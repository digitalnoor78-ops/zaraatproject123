import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Loader2,
  Mic,
  MicOff,
  Pause,
  PhoneCall,
  Play,
  RotateCcw,
  Send,
  Volume2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { saveAIChatRecord } from '../../services/firestoreService';
import { answerQuestionOffline } from '../../services/offlineAgriAssistant';
import type { LanguageCode } from '../../types/zaraa';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceGuidePage() {
  const { user } = useAuth();
  const siteData = useSiteData();
  const { settings } = siteData;
  const { lang, setLang, t } = useLanguage();
  const isOnline = useOnlineStatus();

  const [language, setLanguage] = useState<LanguageCode>(lang);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [synthesizingAudio, setSynthesizingAudio] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [manualText, setManualText] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setLanguage(lang);
  }, [lang]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      window.speechSynthesis?.cancel();
    };
  }, [audioUrl]);

  const selectLanguage = (next: LanguageCode) => {
    setLanguage(next);
    setLang(next);
  };

  const askVoiceAI = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;

    setError('');
    setLoadingAnswer(true);
    setAssistantReply('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setIsPlaying(false);

    if (!isOnline) {
      const offlineReply = answerQuestionOffline(clean, language, siteData);
      setAssistantReply(offlineReply);
      await generateSpeechAudio(offlineReply, language);
      setLoadingAnswer(false);
      return;
    }

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          language,
          systemGuidance:
            'Give a clear, concise spoken-friendly response (3–5 sentences) suitable for reading aloud to a farmer.',
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || t('Voice Guide could not generate a response.', 'جواب تیار نہیں ہو سکا۔')
        );
      }

      setAssistantReply(data.reply);

      if (user) {
        saveAIChatRecord({
          userId: user.uid,
          question: clean,
          answer: data.reply,
          language,
          mode: 'voice',
        }).catch(() => undefined);
      }

      await generateSpeechAudio(data.reply, language);
    } catch {
      const fallbackReply = answerQuestionOffline(clean, language, siteData);
      setAssistantReply(fallbackReply);
      await generateSpeechAudio(fallbackReply, language);
    } finally {
      setLoadingAnswer(false);
    }
  };

  const generateSpeechAudio = async (text: string, targetLang: LanguageCode) => {
    setSynthesizingAudio(true);
    try {
      if (!navigator.onLine) {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = targetLang === 'ur' ? 'ur-PK' : 'en-US';
          window.speechSynthesis.speak(utter);
        }
        return;
      }
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: targetLang }),
      });
      const data = (await res.json()) as { audioBase64?: string };
      if (res.ok && data.audioBase64) {
        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        return;
      }
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang === 'ur' ? 'ur-PK' : 'en-US';
        window.speechSynthesis.speak(utter);
      }
    } catch {
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang === 'ur' ? 'ur-PK' : 'en-US';
        window.speechSynthesis.speak(utter);
      }
    } finally {
      setSynthesizingAudio(false);
    }
  };

  const startMicrophone = async () => {
    setError('');

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((tr) => tr.stop());

        const recognition = new SpeechRec();
        recognition.lang = language === 'ur' ? 'ur-PK' : 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          if (transcript) {
            setRecognizedText(transcript);
            setManualText(transcript);
            askVoiceAI(transcript);
          }
        };

        recognition.onerror = () => {
          setListening(false);
          setError(
            t(
              'Microphone unavailable or speech not captured. Please type your question below.',
              'مائیکروفون دستیاب نہیں یا آواز واضح نہیں تھی۔ براہ کرم نیچے اپنا سوال لکھیں۔'
            )
          );
        };

        recognition.onend = () => {
          setListening(false);
        };

        recognitionRef.current = recognition;
        setListening(true);
        recognition.start();
        return;
      } catch {
        setListening(false);
        setError(
          t(
            'Microphone permission was denied. Please enable microphone access or type your question below.',
            'مائیکروفون کی اجازت نہیں ملی۔ براہ کرم نیچے سوال لکھ کر پوچھیں۔'
          )
        );
        return;
      }
    }

    if (!navigator.mediaDevices || !window.MediaRecorder) {
      setError(
        t(
          'This browser does not support voice recording. Please use the text input below.',
          'یہ براؤزر آواز ریکارڈنگ کو سپورٹ نہیں کرتا۔ براہ کرم نیچے سوال لکھیں۔'
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setListening(false);
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          if (typeof reader.result !== 'string') return;
          setTranscribing(true);
          try {
            const res = await fetch('/api/ai/voice-transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: reader.result,
                mimeType: blob.type || 'audio/webm',
                language,
              }),
            });
            const data = (await res.json()) as { transcript?: string; error?: string };
            if (!res.ok || !data.transcript) {
              throw new Error(
                data.error || t('Could not transcribe voice recording.', 'آواز کو تحریر میں تبدیل نہیں کیا جا سکا۔')
              );
            }
            setRecognizedText(data.transcript);
            setManualText(data.transcript);
            await askVoiceAI(data.transcript);
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : t('Audio transcription failed.', 'آواز کی شناخت ناکام رہی۔')
            );
          } finally {
            setTranscribing(false);
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      setListening(true);
      recorder.start();
    } catch {
      setListening(false);
      setError(
        t(
          'Microphone permission denied or unavailable. Please type your question below.',
          'مائیکروفون دستیاب نہیں ہے۔ براہ کرم نیچے اپنا سوال لکھیں۔'
        )
      );
    }
  };

  const stopMicrophone = () => {
    if (recognitionRef.current && listening) {
      recognitionRef.current.stop();
      setListening(false);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    if ('speechSynthesis' in window && assistantReply) {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        setIsPlaying(false);
      } else if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
      } else {
        const utter = new SpeechSynthesisUtterance(assistantReply);
        utter.lang = language === 'ur' ? 'ur-PK' : 'en-US';
        utter.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(utter);
        setIsPlaying(true);
      }
    }
  };

  const replayAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }
    if ('speechSynthesis' in window && assistantReply) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(assistantReply);
      utter.lang = language === 'ur' ? 'ur-PK' : 'en-US';
      utter.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utter);
      setIsPlaying(true);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    setRecognizedText(manualText.trim());
    askVoiceAI(manualText.trim());
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Voice Accessibility', 'آواز کے ذریعے رہنمائی')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
              {t('Farmer Voice Guide', 'کسان وائس گائیڈ')}
            </h1>
            <p className="text-sm text-[#245746] mt-1">
              {language === 'ur' ? settings.voiceWelcomeUrdu : settings.voiceWelcomeEnglish}
            </p>
          </div>

          <div className="flex gap-2 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => selectLanguage('en')}
              className={`font-latin px-4 py-2 rounded-lg text-xs font-semibold ${
                language === 'en'
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'bg-[#F3ECE0] border border-[#D3C7AE]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => selectLanguage('ur')}
              className={`font-urdu-label px-4 py-1.5 rounded-lg text-sm font-semibold ${
                language === 'ur'
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'bg-[#F3ECE0] border border-[#D3C7AE]'
              }`}
            >
              اردو
            </button>
          </div>
        </div>

        {/* Live Two-Way WebRTC Agronomist Call Option */}
        <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#EDE6D6]/75">
              {t('Real-Time Conversation', 'براہِ راست دو طرفہ گفتگو')}
            </div>
            <div className="font-display text-lg font-bold">
              {t('Prefer a live two-way phone call?', 'کیا آپ براہِ راست فون کال پر بات کرنا چاہتے ہیں؟')}
            </div>
            <p className="text-xs text-[#EDE6D6]/80">
              {t('Connect immediately via WebRTC to speak freely with our AI agricultural advisor.', 'براہِ راست صوتی کال کے ذریعے اے آئی ماہرِ زراعت سے بات کریں۔')}
            </p>
          </div>
          <Link
            to="/call-agronomist"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-sm font-semibold hover:bg-[#F3ECE0] transition-colors shrink-0"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}</span>
          </Link>
        </div>

        {/* Microphone Panel */}
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <button
              type="button"
              onClick={listening ? stopMicrophone : startMicrophone}
              disabled={transcribing || loadingAnswer}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                listening
                  ? 'bg-red-700 text-white hover:bg-red-800'
                  : 'bg-[#173F32] text-[#EDE6D6] hover:bg-[#0F2B22]'
              }`}
              aria-label={listening ? t('Stop microphone', 'مائیک بند کریں') : t('Start speaking', 'بولنا شروع کریں')}
            >
              {listening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>

            <div className="space-y-1.5 text-center sm:text-start">
              <h2 className="font-display text-xl font-bold">
                {listening
                  ? t('Listening to your question... Tap to stop', 'آپ کا سوال سنا جا رہا ہے... روکنے کے لیے دبائیں')
                  : transcribing
                  ? t('Transcribing recorded speech...', 'آواز کو تحریر میں بدلا جا رہا ہے...')
                  : t('Tap the Microphone to Speak', 'بولنے کے لیے مائیکروفون کا بٹن دبائیں')}
              </h2>
              <p className="text-sm text-[#245746]">
                {language === 'ur'
                  ? 'فصلوں، آبپاشی، کھاد یا بیماریوں کے بارے میں اردو میں بولیں یا نیچے سوال لکھیں۔'
                  : 'Speak clearly in English about crops, irrigation, fertilizers, or diseases, or type your question below.'}
              </p>
            </div>
          </div>

          {/* Manual Fallback Input */}
          <form onSubmit={handleManualSubmit} className="pt-4 border-t border-[#D3C7AE] flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              dir="auto"
              placeholder={
                language === 'ur'
                  ? 'مائیکروفون کے بجائے یہاں سوال لکھیں...'
                  : 'Type your farming question here...'
              }
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
            />
            <button
              type="submit"
              disabled={!manualText.trim() || loadingAnswer}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {language === 'ur' ? 'جواب سنیں' : 'Ask Voice Guide'}
            </button>
          </form>

          {error && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Recognized Question & Spoken Response */}
        {(recognizedText || loadingAnswer || assistantReply) && (
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-5">
            {recognizedText && (
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#245746]">
                  {language === 'ur' ? 'پوچھا گیا سوال' : 'Recognized Question'}
                </div>
                <p dir="auto" className="text-base font-medium text-[#173F32]">
                  {recognizedText}
                </p>
              </div>
            )}

            {loadingAnswer && (
              <div className="flex items-center gap-2.5 text-sm text-[#245746]">
                <Loader2 className="w-4 h-4 animate-spin" />
                {language === 'ur' ? 'آواز میں جواب تیار ہو رہا ہے...' : 'Generating spoken guidance...'}
              </div>
            )}

            {assistantReply && (
              <div className="pt-4 border-t border-[#D3C7AE] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#245746]">
                    <Volume2 className="w-4 h-4" />
                    {language === 'ur' ? 'زراعت صوتی جواب' : 'ZARAA Voice Response'}
                  </div>

                  <div className="flex items-center gap-2">
                    {synthesizingAudio ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#245746]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        {language === 'ur' ? 'آواز تیار ہو رہی ہے...' : 'Preparing audio...'}
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={togglePlayback}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22]"
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          {isPlaying ? t('Pause', 'روکیں') : t('Play', 'چلائیں')}
                        </button>
                        <button
                          type="button"
                          onClick={replayAudio}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#173F32] text-xs font-semibold hover:bg-[#173F32]/5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {t('Replay', 'دوبارہ سنیں')}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <p dir="auto" className="text-base leading-relaxed text-[#173F32] whitespace-pre-wrap">
                  {assistantReply}
                </p>

                {audioUrl && (
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    controls
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    className="w-full"
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
