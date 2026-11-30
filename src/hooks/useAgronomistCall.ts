import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types/zaraa';

export type CallStatus =
  | 'idle'
  | 'requesting_mic'
  | 'signaling'
  | 'connecting'
  | 'connected'
  | 'ended'
  | 'error';

export interface CallTranscriptEntry {
  id: string;
  speaker: 'farmer' | 'agronomist';
  text: string;
  timestamp: string;
}

export interface WebRTCStatsSnapshot {
  connectionState: string;
  iceState: string;
  bitrateKbps: number;
  packetsSent: number;
}

const TARGET_INPUT_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;

function resampleFloat32(
  input: Float32Array,
  fromRate: number,
  toRate: number
): Float32Array {
  if (!fromRate || fromRate === toRate || input.length === 0) {
    return input;
  }
  const ratio = fromRate / toRate;
  const outputLength = Math.max(1, Math.round(input.length / ratio));
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(input.length - 1, low + 1);
    const frac = srcIndex - low;
    output[i] = input[low] * (1 - frac) + input[high] * frac;
  }
  return output;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return uint8ToBase64(new Uint8Array(buffer));
}

function base64Pcm16ToAudioBuffer(
  base64: string,
  audioCtx: AudioContext
): AudioBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  const audioBuffer = audioCtx.createBuffer(1, sampleCount, OUTPUT_SAMPLE_RATE);
  audioBuffer.copyToChannel(float32, 0);
  return audioBuffer;
}

function encodePcmChunksToWavBase64(chunks: Float32Array[], sampleRate: number): string {
  const totalSamples = chunks.reduce((sum, arr) => sum + arr.length, 0);
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) {
      const s = Math.max(-1, Math.min(1, chunk[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return uint8ToBase64(new Uint8Array(buffer));
}

async function decodePlayableAudioBuffer(
  base64: string,
  audioCtx: AudioContext
): Promise<AudioBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const isRiffWav =
    bytes.length > 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;

  if (isRiffWav) {
    try {
      const copied = bytes.buffer.slice(0);
      return await audioCtx.decodeAudioData(copied);
    } catch {
      // Fall back to PCM16 decode below if container header is unsupported
    }
  }
  return base64Pcm16ToAudioBuffer(base64, audioCtx);
}

export function useAgronomistCall() {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [error, setError] = useState('');
  const [micNotice, setMicNotice] = useState('');
  const [callId, setCallId] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [isAgronomistSpeaking, setIsAgronomistSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [aiLevel, setAiLevel] = useState(0);
  const [transcript, setTranscript] = useState<CallTranscriptEntry[]>([]);
  const [webrtcStats, setWebrtcStats] = useState<WebRTCStatsSnapshot>({
    connectionState: 'new',
    iceState: 'new',
    bitrateKbps: 0,
    packetsSent: 0,
  });

  // Mutable refs to prevent stale closures inside audio/WS callbacks
  const statusRef = useRef<CallStatus>('idle');
  const callGenRef = useRef(0);
  const intentionalCloseRef = useRef(false);
  const callModeRef = useRef<'ws' | 'rest'>('ws');
  const cropFocusRef = useRef<string>('General Agronomy');
  const restHistoryRef = useRef<Array<{ role: 'user' | 'model'; text: string }>>([]);
  const restBusyRef = useRef<boolean>(false);
  const restSpeechChunksRef = useRef<Float32Array[]>([]);
  const micMutedRef = useRef(false);
  const speakerMutedRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const localPcRef = useRef<RTCPeerConnection | null>(null);
  const remotePcRef = useRef<RTCPeerConnection | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const outputGainRef = useRef<GainNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const silentSinkRef = useRef<GainNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const silentPcmCacheRef = useRef<{ samples: number; base64: string } | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const timerIntervalRef = useRef<number | null>(null);
  const statsIntervalRef = useRef<number | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const prevBytesSentRef = useRef<{ bytes: number; ts: number }>({ bytes: 0, ts: 0 });
  const turnOpenRef = useRef<{ farmer: boolean; agronomist: boolean }>({
    farmer: false,
    agronomist: false,
  });
  const agronomistSpeakingUntilRef = useRef<number>(0);
  const noiseFloorRef = useRef<number>(0.004);
  const inSpeechRef = useRef<boolean>(false);
  const lastSpeechTsRef = useRef<number>(0);
  const lastMeterTsRef = useRef<number>(0);
  const callLangRef = useRef<LanguageCode>('en');

  const updateStatus = (next: CallStatus) => {
    statusRef.current = next;
    setStatus(next);
  };

  const getSilentPcmBase64 = (sampleCount: number): string => {
    const cached = silentPcmCacheRef.current;
    if (cached && cached.samples === sampleCount) {
      return cached.base64;
    }
    const base64 = uint8ToBase64(new Uint8Array(sampleCount * 2));
    silentPcmCacheRef.current = { samples: sampleCount, base64 };
    return base64;
  };

  const stopScheduledAudio = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.onended = null;
        src.stop();
      } catch {
        // already stopped
      }
    });
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    agronomistSpeakingUntilRef.current = 0;
    setIsAgronomistSpeaking(false);
  }, []);

  const cleanupResources = useCallback(() => {
    intentionalCloseRef.current = true;

    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (statsIntervalRef.current) {
      window.clearInterval(statsIntervalRef.current);
      statsIntervalRef.current = null;
    }
    if (meterRafRef.current) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }

    stopScheduledAudio();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceNodeRef.current = null;
    }

    if (silentSinkRef.current) {
      try {
        silentSinkRef.current.disconnect();
      } catch {
        // ignore
      }
      silentSinkRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      try {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'end' }));
        }
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
        // ignore
      }
    }

    if (localPcRef.current) {
      try {
        localPcRef.current.close();
      } catch {
        // ignore
      }
      localPcRef.current = null;
    }

    if (remotePcRef.current) {
      try {
        remotePcRef.current.close();
      } catch {
        // ignore
      }
      remotePcRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => undefined);
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => undefined);
      outputCtxRef.current = null;
    }

    outputGainRef.current = null;
    outputAnalyserRef.current = null;
    restSpeechChunksRef.current = [];
    restHistoryRef.current = [];
    restBusyRef.current = false;
    setMicLevel(0);
    setAiLevel(0);
  }, [stopScheduledAudio]);

  useEffect(() => {
    return () => {
      callGenRef.current += 1;
      cleanupResources();
    };
  }, [cleanupResources]);

  const appendTranscript = useCallback(
    (speaker: 'farmer' | 'agronomist', textChunk: string) => {
      if (!textChunk) return;
      if (speaker === 'farmer') {
        turnOpenRef.current.agronomist = false;
      } else {
        turnOpenRef.current.farmer = false;
      }

      const isContinuation = turnOpenRef.current[speaker];
      if (!isContinuation && !textChunk.trim()) return;

      turnOpenRef.current[speaker] = true;
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      setTranscript((prev) => {
        const last = prev[prev.length - 1];
        if (isContinuation && last && last.speaker === speaker) {
          return [
            ...prev.slice(0, -1),
            {
              ...last,
              text: `${last.text}${textChunk}`,
            },
          ];
        }
        return [
          ...prev,
          {
            id: `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            speaker,
            text: textChunk.trimStart(),
            timestamp: nowLabel,
          },
        ];
      });
    },
    []
  );

  const playAudioBufferThroughOutput = useCallback((audioBuffer: AudioBuffer) => {
    const ctx = outputCtxRef.current;
    const gain = outputGainRef.current;
    if (!ctx || !gain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    const src = ctx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(gain);

    const startAt = Math.max(ctx.currentTime + 0.015, nextStartTimeRef.current);
    src.start(startAt);
    nextStartTimeRef.current = startAt + audioBuffer.duration;
    const remainingMs = Math.max(0, (nextStartTimeRef.current - ctx.currentTime) * 1000);
    agronomistSpeakingUntilRef.current = Date.now() + remainingMs + 60;
    activeSourcesRef.current.add(src);
    setIsAgronomistSpeaking(true);

    src.onended = () => {
      activeSourcesRef.current.delete(src);
      if (activeSourcesRef.current.size === 0) {
        agronomistSpeakingUntilRef.current = Date.now() + 60;
        setIsAgronomistSpeaking(false);
      }
    };
  }, []);

  const processRestTurn = useCallback(
    async (gen: number, promptText: string, alreadyAppendedFarmer = false) => {
      const clean = promptText.trim();
      if (!clean || callGenRef.current !== gen || restBusyRef.current) return;

      restBusyRef.current = true;
      try {
        if (!alreadyAppendedFarmer) {
          turnOpenRef.current.farmer = false;
          appendTranscript('farmer', clean);
          turnOpenRef.current.farmer = false;
        }

        const lang = callLangRef.current;
        const guidance = [
          `You are Tariq, a calm senior male agricultural advisor at ZARAA in Pakistan speaking in a voice call about ${cropFocusRef.current}.`,
          'Answer directly in 1 to 3 crisp, practical spoken sentences without markdown, bullets, or asterisks.',
          lang === 'ur'
            ? 'Speak strictly in natural masculine Pakistani Urdu (اردو) using Pakistani farming terms.'
            : 'Speak clearly and warmly in English (or Pakistani Urdu if the caller spoke Urdu).',
        ].join(' ');

        const chatRes = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: clean,
            history: restHistoryRef.current.slice(-8),
            language: lang,
            systemGuidance: guidance,
          }),
        });
        const chatData = (await chatRes.json()) as { reply?: string; error?: string };
        if (callGenRef.current !== gen) return;

        if (!chatRes.ok || !chatData.reply) {
          throw new Error(chatData.error || 'Could not reach Agronomist AI.');
        }

        const replyText = chatData.reply.replace(/[*_`#]/g, '').trim();
        restHistoryRef.current = [
          ...restHistoryRef.current.slice(-8),
          { role: 'user', text: clean },
          { role: 'model', text: replyText },
        ];

        turnOpenRef.current.agronomist = false;
        appendTranscript('agronomist', replyText);
        turnOpenRef.current.agronomist = false;

        try {
          const ttsRes = await fetch('/api/ai/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: replyText, language: lang }),
          });
          const ttsData = (await ttsRes.json()) as { audioBase64?: string };
          if (callGenRef.current !== gen) return;
          if (ttsRes.ok && ttsData.audioBase64 && outputCtxRef.current) {
            const audioBuffer = await decodePlayableAudioBuffer(
              ttsData.audioBase64,
              outputCtxRef.current
            );
            if (callGenRef.current === gen) {
              stopScheduledAudio();
              playAudioBufferThroughOutput(audioBuffer);
            }
          }
        } catch {
          // Text reply is already shown cleanly in transcript even if TTS fails
        }
      } catch (err) {
        if (callGenRef.current !== gen) return;
        const msg = err instanceof Error ? err.message : 'Unable to process consultation turn.';
        setMicNotice(msg);
      } finally {
        restBusyRef.current = false;
      }
    },
    [appendTranscript, playAudioBufferThroughOutput, stopScheduledAudio]
  );

  const submitCapturedRestSpeech = useCallback(
    async (gen: number) => {
      const chunks = restSpeechChunksRef.current;
      restSpeechChunksRef.current = [];
      if (!chunks.length || callGenRef.current !== gen || restBusyRef.current) return;

      const totalSamples = chunks.reduce((sum, arr) => sum + arr.length, 0);
      if (totalSamples < 5600) return;

      const wavBase64 = encodePcmChunksToWavBase64(chunks, TARGET_INPUT_RATE);
      try {
        const transRes = await fetch('/api/ai/voice-transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: wavBase64,
            mimeType: 'audio/wav',
            language: callLangRef.current,
          }),
        });
        const transData = (await transRes.json()) as { transcript?: string };
        if (callGenRef.current !== gen) return;
        const heard = (transData.transcript || '').trim();
        if (heard) {
          await processRestTurn(gen, heard, false);
        }
      } catch {
        // Ignore transient transcription error and keep call active
      }
    },
    [processRestTurn]
  );

  const attachMicProcessor = useCallback(
    (stream: MediaStream, activeInputCtx: AudioContext, gen: number) => {
      if (processorRef.current) {
        processorRef.current.onaudioprocess = null;
        try {
          processorRef.current.disconnect();
        } catch {
          // ignore
        }
      }
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {
          // ignore
        }
      }
      if (silentSinkRef.current) {
        try {
          silentSinkRef.current.disconnect();
        } catch {
          // ignore
        }
      }

      const source = activeInputCtx.createMediaStreamSource(stream);
      const processor = activeInputCtx.createScriptProcessor(2048, 1, 1);
      const silentSink = activeInputCtx.createGain();
      silentSink.gain.value = 0;

      sourceNodeRef.current = source;
      processorRef.current = processor;
      silentSinkRef.current = silentSink;

      source.connect(processor);
      processor.connect(silentSink);
      silentSink.connect(activeInputCtx.destination);

      processor.onaudioprocess = (ev) => {
        if (callGenRef.current !== gen || statusRef.current !== 'connected') {
          return;
        }

        const isWsMode = callModeRef.current === 'ws';
        if (isWsMode && (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN)) {
          return;
        }

        const now = Date.now();
        const rawChannel = ev.inputBuffer.getChannelData(0);
        const pcmChannel =
          activeInputCtx.sampleRate !== TARGET_INPUT_RATE
            ? resampleFloat32(rawChannel, activeInputCtx.sampleRate, TARGET_INPUT_RATE)
            : new Float32Array(rawChannel);

        const outputRunning = outputCtxRef.current?.state === 'running';
        const withinEchoWindow = now < agronomistSpeakingUntilRef.current;
        const hasQueuedAudio =
          outputRunning &&
          activeSourcesRef.current.size > 0 &&
          now < agronomistSpeakingUntilRef.current + 1200;
        if (activeSourcesRef.current.size > 0 && now >= agronomistSpeakingUntilRef.current + 1200) {
          activeSourcesRef.current.clear();
          setIsAgronomistSpeaking(false);
        }
        const echoActive = withinEchoWindow || hasQueuedAudio;

        let sum = 0;
        let count = 0;
        for (let i = 0; i < pcmChannel.length; i += 4) {
          sum += pcmChannel[i] * pcmChannel[i];
          count++;
        }
        const rms = Math.sqrt(sum / Math.max(1, count));

        if (now - lastMeterTsRef.current >= 100) {
          lastMeterTsRef.current = now;
          setMicLevel(micMutedRef.current || echoActive ? 0 : Math.min(1, rms * 6));
        }

        if (micMutedRef.current || echoActive || (!isWsMode && restBusyRef.current)) {
          if (inSpeechRef.current) {
            inSpeechRef.current = false;
            if (isWsMode && wsRef.current) {
              wsRef.current.send(JSON.stringify({ type: 'audioStreamEnd' }));
            } else if (!isWsMode) {
              void submitCapturedRestSpeech(gen);
            }
          }
          if (isWsMode && wsRef.current && wsRef.current.bufferedAmount <= 32768) {
            wsRef.current.send(
              JSON.stringify({ type: 'audio', data: getSilentPcmBase64(pcmChannel.length) })
            );
          }
          return;
        }

        const speechThreshold = Math.max(0.007, noiseFloorRef.current * 2.4);
        if (rms > speechThreshold) {
          inSpeechRef.current = true;
          lastSpeechTsRef.current = now;
        } else {
          noiseFloorRef.current = Math.min(
            0.025,
            Math.max(0.0015, noiseFloorRef.current * 0.94 + rms * 0.06)
          );
        }

        const silenceElapsed = now - lastSpeechTsRef.current;
        const keepSendingVoice = inSpeechRef.current && silenceElapsed <= (isWsMode ? 550 : 900);

        if (inSpeechRef.current && silenceElapsed > (isWsMode ? 550 : 900)) {
          inSpeechRef.current = false;
          if (isWsMode && wsRef.current) {
            wsRef.current.send(
              JSON.stringify({ type: 'audio', data: getSilentPcmBase64(pcmChannel.length) })
            );
            wsRef.current.send(JSON.stringify({ type: 'audioStreamEnd' }));
          } else if (!isWsMode) {
            void submitCapturedRestSpeech(gen);
          }
          return;
        }

        if (!isWsMode) {
          if (keepSendingVoice) {
            restSpeechChunksRef.current.push(new Float32Array(pcmChannel));
            if (restSpeechChunksRef.current.length > 200) {
              inSpeechRef.current = false;
              void submitCapturedRestSpeech(gen);
            }
          }
          return;
        }

        if (!wsRef.current || (!keepSendingVoice && wsRef.current.bufferedAmount > 32768)) {
          return;
        }

        const base64Audio = keepSendingVoice
          ? float32ToPcm16Base64(pcmChannel)
          : getSilentPcmBase64(pcmChannel.length);

        wsRef.current.send(
          JSON.stringify({
            type: 'audio',
            data: base64Audio,
          })
        );
      };
    },
    [submitCapturedRestSpeech]
  );

  const startCall = useCallback(
    async ({
      language,
      cropFocus,
    }: {
      language: LanguageCode;
      cropFocus: string;
    }) => {
      if (
        statusRef.current === 'requesting_mic' ||
        statusRef.current === 'signaling' ||
        statusRef.current === 'connecting' ||
        statusRef.current === 'connected'
      ) {
        return;
      }

      const gen = callGenRef.current + 1;
      callGenRef.current = gen;

      cleanupResources();
      intentionalCloseRef.current = false;
      callLangRef.current = language;
      cropFocusRef.current = cropFocus || 'General Agronomy';
      callModeRef.current = 'ws';
      setError('');
      setMicNotice('');
      setTranscript([]);
      setDurationSeconds(0);
      setIsMicMuted(false);
      setIsSpeakerMuted(false);
      micMutedRef.current = false;
      speakerMutedRef.current = false;
      prevBytesSentRef.current = { bytes: 0, ts: 0 };
      turnOpenRef.current = { farmer: false, agronomist: false };
      agronomistSpeakingUntilRef.current = 0;
      noiseFloorRef.current = 0.004;
      inSpeechRef.current = false;
      lastSpeechTsRef.current = 0;
      lastMeterTsRef.current = 0;

      let inputCtx: AudioContext | null = null;
      let outputCtx: AudioContext | null = null;

      try {
        if (typeof RTCPeerConnection === 'undefined') {
          throw new Error(
            language === 'ur'
              ? 'اس براؤزر میں ویب آر ٹی سی دستیاب نہیں ہے۔'
              : 'WebRTC is not supported in this browser.'
          );
        }

        inputCtx = new AudioContext({ sampleRate: TARGET_INPUT_RATE });
        outputCtx = new AudioContext({ sampleRate: OUTPUT_SAMPLE_RATE });
        void inputCtx.resume().catch(() => undefined);
        void outputCtx.resume().catch(() => undefined);
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;
        nextStartTimeRef.current = outputCtx.currentTime;

        const gainNode = outputCtx.createGain();
        gainNode.gain.value = 1;
        const analyser = outputCtx.createAnalyser();
        analyser.fftSize = 128;
        gainNode.connect(analyser);
        analyser.connect(outputCtx.destination);
        outputGainRef.current = gainNode;
        outputAnalyserRef.current = analyser;

        // 1. Capture microphone (gracefully fall back to Listen & Type-to-Voice mode if blocked)
        updateStatus('requesting_mic');
        let micStream: MediaStream | null = null;
        if (navigator.mediaDevices?.getUserMedia) {
          try {
            micStream = await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
                channelCount: 1,
              },
            });
          } catch (micErr) {
            const errName = micErr instanceof Error ? micErr.name : '';
            if (errName === 'OverconstrainedError' || errName === 'TypeError') {
              try {
                micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
              } catch {
                micStream = null;
              }
            } else {
              micStream = null;
            }
          }
        }

        if (callGenRef.current !== gen) {
          if (micStream) micStream.getTracks().forEach((tr) => tr.stop());
          return;
        }

        if (micStream) {
          micStreamRef.current = micStream;
        } else {
          micMutedRef.current = true;
          setIsMicMuted(true);
          setMicNotice(
            language === 'ur'
              ? 'براؤزر نے مائیکروفون کی اجازت روک دی ہے — آپ نیچے سوال لکھ کر یا موضوع چن کر کال پر آواز میں جواب سن سکتے ہیں، یا براؤزر سیٹنگز سے مائیک کھول کر Unmute دبائیں۔'
              : 'Microphone access was blocked by the browser — you are connected in Listen & Type mode. Type a question below to hear Tariq reply aloud, or allow Microphone in browser site settings and tap Unmute.'
          );
        }

        // 2. Establish WebRTC RTCPeerConnection & negotiate SDP offer with server
        updateStatus('signaling');
        const defaultIce: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }];
        const localPc = new RTCPeerConnection({ iceServers: defaultIce });
        const remotePc = new RTCPeerConnection({ iceServers: defaultIce });
        localPcRef.current = localPc;
        remotePcRef.current = remotePc;

        localPc.createDataChannel('agronomist-telemetry');
        if (micStream) {
          micStream.getAudioTracks().forEach((track) => {
            localPc.addTrack(track, micStream);
          });
        }

        localPc.onicecandidate = (e) => {
          if (e.candidate) {
            remotePc.addIceCandidate(e.candidate).catch(() => undefined);
          }
        };
        remotePc.onicecandidate = (e) => {
          if (e.candidate) {
            localPc.addIceCandidate(e.candidate).catch(() => undefined);
          }
        };

        const offer = await localPc.createOffer({ offerToReceiveAudio: true });
        await localPc.setLocalDescription(offer);
        if (callGenRef.current !== gen) return;

        const sigRes = await fetch('/api/webrtc/offer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sdp: offer.sdp,
            type: offer.type,
            language,
            cropFocus,
          }),
        });
        const sigData = (await sigRes.json()) as {
          callId?: string;
          mode?: 'ws' | 'rest';
          wsPath?: string | null;
          error?: string;
        };
        if (callGenRef.current !== gen) return;

        if (!sigRes.ok || !sigData.callId) {
          throw new Error(
            sigData.error ||
              (language === 'ur'
                ? 'ایگرونومسٹ کال سرور سے رابطہ ممکن نہیں ہوا۔'
                : 'Could not establish WebRTC call session with the server.')
          );
        }
        setCallId(sigData.callId);

        await remotePc.setRemoteDescription(offer);
        const answer = await remotePc.createAnswer();
        await remotePc.setLocalDescription(answer);
        await localPc.setRemoteDescription(answer);
        if (callGenRef.current !== gen) return;

        if (inputCtx.state === 'suspended') {
          await inputCtx.resume().catch(() => undefined);
        }
        if (outputCtx.state === 'suspended') {
          await outputCtx.resume().catch(() => undefined);
        }

        const startConnectedLoop = () => {
          if (callGenRef.current !== gen) return;
          updateStatus('connected');

          if (!timerIntervalRef.current) {
            timerIntervalRef.current = window.setInterval(() => {
              setDurationSeconds((s) => s + 1);
            }, 1000);
          }

          if (!statsIntervalRef.current) {
            statsIntervalRef.current = window.setInterval(async () => {
              const pc = localPcRef.current;
              if (!pc) return;
              try {
                const report = await pc.getStats();
                let packetsSent = 0;
                let bytesSent = 0;
                report.forEach((stat) => {
                  if (stat.type === 'outbound-rtp' && stat.kind === 'audio') {
                    packetsSent = Number(stat.packetsSent || 0);
                    bytesSent = Number(stat.bytesSent || 0);
                  }
                });
                const now = Date.now();
                let bitrateKbps = 0;
                if (prevBytesSentRef.current.ts > 0 && now > prevBytesSentRef.current.ts) {
                  const deltaBytes = Math.max(0, bytesSent - prevBytesSentRef.current.bytes);
                  const deltaSec = (now - prevBytesSentRef.current.ts) / 1000;
                  bitrateKbps = Math.round((deltaBytes * 8) / deltaSec / 1000);
                }
                prevBytesSentRef.current = { bytes: bytesSent, ts: now };
                setWebrtcStats({
                  connectionState: pc.connectionState,
                  iceState: pc.iceConnectionState,
                  bitrateKbps,
                  packetsSent,
                });
              } catch {
                // ignore stats read error
              }
            }, 1500);
          }

          if (!meterRafRef.current) {
            const dataArray = new Uint8Array(64);
            const pumpMeter = () => {
              if (callGenRef.current !== gen) return;
              if (outputAnalyserRef.current && statusRef.current === 'connected') {
                outputAnalyserRef.current.getByteFrequencyData(dataArray);
                let avg = 0;
                for (let i = 0; i < dataArray.length; i++) avg += dataArray[i];
                const normalized = Math.min(1, avg / (dataArray.length * 95));
                setAiLevel(speakerMutedRef.current ? 0 : normalized);
              }
              meterRafRef.current = requestAnimationFrame(pumpMeter);
            };
            meterRafRef.current = requestAnimationFrame(pumpMeter);
          }
        };

        const enterRestVoiceMode = () => {
          if (callGenRef.current !== gen) return;
          callModeRef.current = 'rest';
          if (wsRef.current) {
            try {
              wsRef.current.onopen = null;
              wsRef.current.onmessage = null;
              wsRef.current.onerror = null;
              wsRef.current.onclose = null;
              wsRef.current.close();
            } catch {
              // ignore
            }
            wsRef.current = null;
          }
          startConnectedLoop();
          if (micStream && inputCtxRef.current) {
            attachMicProcessor(micStream, inputCtxRef.current, gen);
          }
        };

        // 3. Connect via WebSocket or serverless HTTPS Voice Turn mode
        updateStatus('connecting');
        if (sigData.mode === 'rest' || !sigData.wsPath) {
          enterRestVoiceMode();
          return;
        }

        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${wsProtocol}//${window.location.host}${sigData.wsPath}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (callGenRef.current !== gen || !inputCtxRef.current || !micStream) return;
          attachMicProcessor(micStream, inputCtxRef.current, gen);
        };

        ws.onmessage = (event) => {
          if (callGenRef.current !== gen) return;
          try {
            const msg = JSON.parse(event.data as string) as {
              type?: string;
              data?: string;
              text?: string;
              message?: string;
            };

            if (msg.type === 'ready') {
              startConnectedLoop();
            } else if (msg.type === 'audio' && msg.data && outputCtxRef.current) {
              const audioBuffer = base64Pcm16ToAudioBuffer(msg.data, outputCtxRef.current);
              playAudioBufferThroughOutput(audioBuffer);
            } else if (msg.type === 'interrupted') {
              stopScheduledAudio();
            } else if (msg.type === 'turnComplete') {
              turnOpenRef.current.agronomist = false;
            } else if (msg.type === 'inputTranscript' && msg.text) {
              appendTranscript('farmer', msg.text);
            } else if (msg.type === 'outputTranscript' && msg.text) {
              appendTranscript('agronomist', msg.text);
            } else if (msg.type === 'error') {
              setError(
                msg.message ||
                  (language === 'ur'
                    ? 'کال کے دوران تکنیکی خرابی پیش آ گئی۔'
                    : 'Live voice session encountered an error.')
              );
              updateStatus('error');
              cleanupResources();
            } else if (msg.type === 'closed') {
              if (statusRef.current === 'connected') {
                updateStatus('ended');
                cleanupResources();
              } else if (statusRef.current === 'connecting') {
                enterRestVoiceMode();
              }
            }
          } catch {
            // ignore non-json frames
          }
        };

        ws.onerror = () => {
          if (intentionalCloseRef.current || callGenRef.current !== gen) return;
          if (statusRef.current === 'connecting') {
            enterRestVoiceMode();
            return;
          }
          if (statusRef.current !== 'ended' && statusRef.current !== 'idle') {
            setError(
              language === 'ur'
                ? 'لائیو وائس کنکشن منقطع ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔'
                : 'Live voice connection failed. Please try calling again.'
            );
            updateStatus('error');
            cleanupResources();
          }
        };

        ws.onclose = () => {
          if (intentionalCloseRef.current || callGenRef.current !== gen) return;
          if (statusRef.current === 'connecting') {
            enterRestVoiceMode();
          } else if (statusRef.current === 'connected') {
            updateStatus('ended');
            cleanupResources();
          }
        };
      } catch (err) {
        if (callGenRef.current !== gen) return;
        const message =
          err instanceof Error
            ? err.message
            : language === 'ur'
            ? 'کال شروع نہیں ہو سکی۔ براہ کرم مائیکروفون کی اجازت چیک کریں۔'
            : 'Unable to start call. Please check microphone permissions.';
        setError(message);
        updateStatus('error');
        cleanupResources();
      }
    },
    [appendTranscript, attachMicProcessor, cleanupResources, playAudioBufferThroughOutput, stopScheduledAudio]
  );

  const endCall = useCallback(() => {
    callGenRef.current += 1;
    cleanupResources();
    updateStatus('ended');
  }, [cleanupResources]);

  const interruptAgronomist = useCallback(() => {
    stopScheduledAudio();
    turnOpenRef.current.agronomist = false;
  }, [stopScheduledAudio]);

  const finishSpeakingNow = useCallback(() => {
    inSpeechRef.current = false;
    if (callModeRef.current === 'rest') {
      void submitCapturedRestSpeech(callGenRef.current);
      return;
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'audioStreamEnd' }));
    }
  }, [submitCapturedRestSpeech]);

  const toggleMicMute = useCallback(async () => {
    const next = !micMutedRef.current;
    if (!next && !micStreamRef.current && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        setMicNotice('');
        if (inputCtxRef.current) {
          if (inputCtxRef.current.state === 'suspended') {
            await inputCtxRef.current.resume().catch(() => undefined);
          }
          attachMicProcessor(stream, inputCtxRef.current, callGenRef.current);
        }
      } catch {
        setMicNotice(
          callLangRef.current === 'ur'
            ? 'مائیکروفون ابھی بھی بلاک ہے۔ براؤزر ایڈریس بار میں مائیک آئیکن سے اجازت دیں یا نیچے سوال لکھ کر بھیجیں۔'
            : 'Microphone is still blocked. Allow Microphone in your browser address bar or type your question below.'
        );
        return;
      }
    }

    micMutedRef.current = next;
    setIsMicMuted(next);
    if (micStreamRef.current) {
      micStreamRef.current.getAudioTracks().forEach((tr) => {
        tr.enabled = !next;
      });
    }
  }, [attachMicProcessor]);

  const toggleSpeakerMute = useCallback(() => {
    const next = !speakerMutedRef.current;
    speakerMutedRef.current = next;
    setIsSpeakerMuted(next);
    if (outputGainRef.current && outputCtxRef.current) {
      outputGainRef.current.gain.setValueAtTime(
        next ? 0 : 1,
        outputCtxRef.current.currentTime
      );
    }
  }, []);

  const sendLiveTopic = useCallback(
    (promptText: string) => {
      const clean = promptText.trim();
      if (!clean || statusRef.current !== 'connected') return;

      if (callModeRef.current === 'rest') {
        stopScheduledAudio();
        void processRestTurn(callGenRef.current, clean, false);
        return;
      }

      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        return;
      }
      stopScheduledAudio();
      appendTranscript('farmer', clean);
      turnOpenRef.current.farmer = false;
      turnOpenRef.current.agronomist = false;
      wsRef.current.send(JSON.stringify({ type: 'text', text: clean }));
    },
    [appendTranscript, processRestTurn, stopScheduledAudio]
  );

  return {
    status,
    error,
    micNotice,
    callId,
    durationSeconds,
    isMicMuted,
    isSpeakerMuted,
    isAgronomistSpeaking,
    micLevel,
    aiLevel,
    transcript,
    webrtcStats,
    startCall,
    endCall,
    interruptAgronomist,
    finishSpeakingNow,
    toggleMicMute,
    toggleSpeakerMute,
    sendLiveTopic,
  };
}
