import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Camera,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Send,
  Sprout,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAgronomistCall } from '../../hooks/useAgronomistCall';
import { saveAIChatRecord } from '../../services/firestoreService';
import type { LanguageCode } from '../../types/zaraa';

interface FocusTopic {
  id: string;
  en: string;
  ur: string;
}

const CROP_TOPICS: FocusTopic[] = [
  { id: 'General Agronomy', en: 'General Agronomy', ur: 'عمومی زراعت' },
  { id: 'Wheat Cultivation', en: 'Wheat', ur: 'گندم' },
  { id: 'Rice Paddy', en: 'Rice', ur: 'چاول / دھان' },
  { id: 'Cotton Care', en: 'Cotton', ur: 'کپاس' },
  { id: 'Maize Farming', en: 'Maize', ur: 'مکئی' },
  { id: 'Sugarcane', en: 'Sugarcane', ur: 'گنا' },
  { id: 'Irrigation & Soil', en: 'Irrigation & Soil', ur: 'آبپاشی اور مٹی' },
  { id: 'Pest & Leaf Disease', en: 'Pest & Disease', ur: 'کیڑے اور بیماریاں' },
];

const QUICK_CALL_TOPICS_EN = [
  'Check wheat first irrigation timing',
  'Yellow rust symptoms on leaves',
  'Urea and DAP schedule per acre',
  'Drip irrigation water saving tips',
];

const QUICK_CALL_TOPICS_UR = [
  'گندم کو پہلا پانی کب لگانا چاہیے؟',
  'پتوں پر زنگ کی بیماری کا علاج بتائیں',
  'فی ایکڑ یوریا اور ڈی اے پی کی مقدار',
  'ڈرپ آبپاشی سے پانی بچانے کا طریقہ',
];

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CallAgronomistPage() {
  const { user } = useAuth();
  const { lang, setLang, isUrdu, t } = useLanguage();

  const [callLang, setCallLang] = useState<LanguageCode>(lang);
  const [selectedTopic, setSelectedTopic] = useState<string>('General Agronomy');
  const [textSteer, setTextSteer] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const savedCallRef = useRef<string>('');

  const {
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
    startCall,
    endCall,
    interruptAgronomist,
    finishSpeakingNow,
    toggleMicMute,
    toggleSpeakerMute,
    sendLiveTopic,
  } = useAgronomistCall();

  useEffect(() => {
    setCallLang(lang);
  }, [lang]);

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [transcript]);

  // Persist finished call summary if user is logged in
  useEffect(() => {
    if (
      status === 'ended' &&
      user &&
      callId &&
      transcript.length > 0 &&
      savedCallRef.current !== callId
    ) {
      savedCallRef.current = callId;
      const summaryQ = transcript
        .filter((item) => item.speaker === 'farmer')
        .map((item) => item.text)
        .join(' | ')
        .slice(0, 400);
      const summaryA = transcript
        .filter((item) => item.speaker === 'agronomist')
        .map((item) => item.text)
        .join(' ')
        .slice(0, 900);
      if (summaryA) {
        saveAIChatRecord({
          userId: user.uid,
          question: summaryQ || `Live Agronomist Call (${selectedTopic})`,
          answer: summaryA,
          language: callLang,
          mode: 'voice',
        }).catch(() => undefined);
      }
    }
  }, [status, user, callId, transcript, selectedTopic, callLang]);

  const isCallActive =
    status === 'requesting_mic' ||
    status === 'signaling' ||
    status === 'connecting' ||
    status === 'connected';

  const isConnecting =
    status === 'requesting_mic' ||
    status === 'signaling' ||
    status === 'connecting';

  const handleLanguageChange = (next: LanguageCode) => {
    setCallLang(next);
    setLang(next);
  };

  const handleStartCall = () => {
    startCall({ language: callLang, cropFocus: selectedTopic });
  };

  const handleTextSteerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textSteer.trim()) return;
    sendLiveTopic(textSteer.trim());
    setTextSteer('');
  };

  const activePulse = Math.max(aiLevel, micLevel * 0.85);
  const orbScale = status === 'connected' ? 1 + activePulse * 0.22 : 1;

  const statusLabel = (() => {
    switch (status) {
      case 'requesting_mic':
        return t('Accessing microphone...', 'مائیکروفون تک رسائی حاصل کی جا رہی ہے...');
      case 'signaling':
        return t('Negotiating WebRTC audio...', 'آواز کا رابطہ قائم کیا جا رہا ہے...');
      case 'connecting':
        return t('Connecting to Agronomist...', 'ماہرِ زراعت سے رابطہ ہو رہا ہے...');
      case 'connected':
        return isAgronomistSpeaking
          ? t('Agronomist Speaking', 'ماہرِ زراعت بول رہے ہیں')
          : isMicMuted
          ? t('Microphone Muted', 'مائیکروفون بند ہے')
          : t('Listening — Speak Freely', 'کال جاری ہے — بات کریں');
      case 'ended':
        return t('Call Ended', 'کال ختم ہو گئی');
      case 'error':
        return t('Call Disconnected', 'کال منقطع ہو گئی');
      default:
        return t('Ready to Call', 'کال کے لیے تیار');
    }
  })();

  const quickTopics = callLang === 'ur' ? QUICK_CALL_TOPICS_UR : QUICK_CALL_TOPICS_EN;

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D3C7AE] pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Live WebRTC Voice Consultation', 'براہِ راست صوتی زرعی مشاورت')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}
            </h1>
            <p className="text-sm sm:text-base text-[#245746] max-w-2xl">
              {t(
                'Start a two-way live voice call with our AI-powered agricultural advisor to discuss sowing, irrigation, fertilizers, or crop health in real time.',
                'کھیتی باڑی، بوائی، آبپاشی، کھاد یا فصلوں کی بیماریوں پر فوری مشورے کے لیے ہمارے اے آئی ماہرِ زراعت سے براہِ راست فون کال کریں۔'
              )}
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-full bg-[#F3ECE0] border border-[#D3C7AE] shrink-0 self-start sm:self-auto" dir="ltr">
            <button
              type="button"
              disabled={isCallActive}
              onClick={() => handleLanguageChange('en')}
              className={`font-latin px-4 py-1.5 rounded-full text-xs font-semibold transition-colors disabled:opacity-60 ${
                callLang === 'en'
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'text-[#173F32] hover:bg-[#EDE6D6]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              disabled={isCallActive}
              onClick={() => handleLanguageChange('ur')}
              className={`font-urdu-label px-4 py-1 rounded-full text-sm font-semibold transition-colors disabled:opacity-60 ${
                callLang === 'ur'
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'text-[#173F32] hover:bg-[#EDE6D6]'
              }`}
            >
              اردو
            </button>
          </div>
        </div>

        {/* Main Grid: Live Call Console + Transcript */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: WebRTC Voice Call Studio */}
          <div className="lg:col-span-7 bg-[#0F2B22] text-[#F3ECE0] rounded-3xl border border-[#173F32] p-6 sm:p-8 space-y-7 shadow-xl">
            {/* Call Top Strip */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#173F32] border border-[#EDE6D6]/20 flex items-center justify-center">
                  <Sprout className="w-5 h-5 text-[#EDE6D6]" />
                </div>
                <div>
                  <div className="font-display font-semibold text-base">
                    {t('ZARAA Senior Agronomist', 'زراعت سینئر ماہرِ زراعت')}
                  </div>
                  <div className="text-xs text-[#EDE6D6]/75 flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        status === 'connected'
                          ? 'bg-emerald-400 animate-pulse'
                          : isConnecting
                          ? 'bg-amber-300 animate-pulse'
                          : 'bg-[#EDE6D6]/40'
                      }`}
                    />
                    <span>{statusLabel}</span>
                  </div>
                </div>
              </div>

              <div className="font-mono text-sm sm:text-base tabular-nums px-3.5 py-1.5 rounded-full bg-[#173F32] border border-[#EDE6D6]/15">
                {formatDuration(durationSeconds)}
              </div>
            </div>

            {/* Crop Consultation Topic Chips */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#EDE6D6]/70">
                {t('Consultation Focus', 'مشاورت کا موضوع')}
              </div>
              <div className="flex flex-wrap gap-2">
                {CROP_TOPICS.map((topic) => {
                  const active = selectedTopic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      disabled={isCallActive}
                      onClick={() => setSelectedTopic(topic.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-60 ${
                        active
                          ? 'bg-[#EDE6D6] text-[#173F32] font-semibold'
                          : 'bg-[#173F32]/80 text-[#EDE6D6]/85 border border-[#EDE6D6]/15 hover:border-[#EDE6D6]/40'
                      }`}
                    >
                      {isUrdu ? topic.ur : topic.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reactive Voice Call Orb */}
            <div className="py-6 flex flex-col items-center justify-center space-y-5">
              <div className="relative flex items-center justify-center w-40 h-40">
                <div
                  className="absolute inset-0 rounded-full bg-[#EDE6D6]/10 transition-transform duration-150"
                  style={{
                    transform: `scale(${orbScale})`,
                    opacity: status === 'connected' ? 0.35 + activePulse * 0.45 : 0.15,
                  }}
                />
                <div
                  className="absolute inset-4 rounded-full border border-[#EDE6D6]/25 transition-transform duration-150"
                  style={{
                    transform: `scale(${status === 'connected' ? 1 + activePulse * 0.14 : 1})`,
                  }}
                />
                <button
                  type="button"
                  onClick={isCallActive ? endCall : handleStartCall}
                  disabled={isConnecting}
                  aria-label={isCallActive ? t('End Call', 'کال بند کریں') : t('Start Voice Call', 'کال شروع کریں')}
                  className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all ${
                    isConnecting
                      ? 'bg-[#EDE6D6]/20 text-[#EDE6D6] cursor-wait'
                      : isCallActive
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-[#EDE6D6] hover:bg-[#F3ECE0] text-[#173F32]'
                  }`}
                >
                  {isConnecting ? (
                    <Loader2 className="w-9 h-9 animate-spin" />
                  ) : isCallActive ? (
                    <PhoneOff className="w-9 h-9" />
                  ) : (
                    <PhoneCall className="w-9 h-9" />
                  )}
                </button>
              </div>

              <div className="text-center space-y-1">
                <div className="text-sm font-semibold text-[#F3ECE0]">
                  {isCallActive
                    ? isAgronomistSpeaking
                      ? t('Advisor is replying — please listen to full answer', 'ماہر جواب دے رہے ہیں — مکمل بات سنیں')
                      : t('Your microphone is live — speak your full question', 'آپ کا مائیکروفون آن ہے — اپنی پوری بات بولیں')
                    : t('Tap the button above to start calling', 'کال شروع کرنے کے لیے اوپر بٹن دبائیں')}
                </div>
                {status === 'connected' && (
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <div className="w-28 h-1.5 rounded-full bg-[#173F32] overflow-hidden">
                      <div
                        className="h-full bg-[#EDE6D6] transition-all duration-75"
                        style={{ width: `${Math.round(micLevel * 100)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#EDE6D6]/65">
                      {t('Mic', 'مائیک')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Call Controls Bar */}
            <div className="pt-4 border-t border-[#EDE6D6]/15 flex flex-wrap items-center justify-center gap-3">
              {!isCallActive ? (
                <button
                  type="button"
                  onClick={handleStartCall}
                  disabled={isConnecting}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-sm font-semibold hover:bg-[#F3ECE0] transition-colors shadow-md"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>{t('Call Agronomist Now', 'ابھی کال شروع کریں')}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={toggleMicMute}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                      isMicMuted
                        ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                        : 'bg-[#173F32] border-[#EDE6D6]/25 text-[#EDE6D6] hover:bg-[#173F32]/80'
                    }`}
                  >
                    {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isMicMuted ? t('Unmute Mic', 'مائیک کھولیں') : t('Mute Mic', 'مائیک بند کریں')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleSpeakerMute}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                      isSpeakerMuted
                        ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                        : 'bg-[#173F32] border-[#EDE6D6]/25 text-[#EDE6D6] hover:bg-[#173F32]/80'
                    }`}
                  >
                    {isSpeakerMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>{isSpeakerMuted ? t('Unmute Audio', 'آواز کھولیں') : t('Mute Audio', 'آواز بند کریں')}</span>
                  </button>

                  {isAgronomistSpeaking ? (
                    <button
                      type="button"
                      onClick={interruptAgronomist}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs sm:text-sm font-semibold hover:bg-[#F3ECE0] transition-colors"
                    >
                      <Mic className="w-4 h-4" />
                      <span>{t('Interrupt & Speak', 'بولنے کے لیے روکیں')}</span>
                    </button>
                  ) : !isMicMuted ? (
                    <button
                      type="button"
                      onClick={finishSpeakingNow}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs sm:text-sm font-semibold hover:bg-[#F3ECE0] transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t('Get Reply Now', 'فوری جواب لیں')}</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={endCall}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>{t('End Call', 'کال بند کریں')}</span>
                  </button>
                </>
              )}
            </div>

            {micNotice && !error && (
              <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-400/40 text-amber-100 text-xs sm:text-sm flex items-start gap-2.5">
                <MicOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>{micNotice}</span>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-400/50 text-amber-100 text-sm flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <span>{error}</span>
                </div>
                {!isCallActive && (
                  <button
                    type="button"
                    onClick={handleStartCall}
                    className="px-3 py-1 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs font-semibold shrink-0 hover:bg-[#F3ECE0]"
                  >
                    {t('Retry', 'دوبارہ کوشش')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Live Call Transcript & Quick Field Prompts */}
          <div className="lg:col-span-5 bg-[#F3ECE0] border border-[#D3C7AE] rounded-3xl p-6 flex flex-col h-[560px]">
            <div className="flex items-center justify-between pb-4 border-b border-[#D3C7AE] shrink-0">
              <div>
                <h2 className="font-display text-xl font-bold">
                  {t('Live Call Transcript', 'کال کی براہِ راست تحریر')}
                </h2>
                <p className="text-xs text-[#245746]">
                  {t('Spoken questions and advice appear here', 'آپ کے سوالات اور ماہر کا مشورہ یہاں درج ہوتا ہے')}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {transcript.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#EDE6D6] border border-[#D3C7AE] flex items-center justify-center text-[#173F32]">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-semibold text-sm">
                      {t('No active conversation yet', 'ابھی کوئی گفتگو شروع نہیں ہوئی')}
                    </div>
                    <p className="text-xs text-[#245746] leading-relaxed max-w-xs">
                      {t(
                        'Press Call Agronomist Now and speak naturally. You can interrupt at any moment to ask follow-up questions.',
                        'کال شروع کریں اور قدرتی انداز میں بات کریں۔ آپ کسی بھی وقت مزید سوال پوچھ سکتے ہیں۔'
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                transcript.map((item) => (
                  <div
                    key={item.id}
                    className={`flex ${item.speaker === 'farmer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        item.speaker === 'farmer'
                          ? 'bg-[#173F32] text-[#EDE6D6]'
                          : 'bg-[#EDE6D6] border border-[#D3C7AE] text-[#173F32]'
                      }`}
                    >
                      <div className="text-[11px] opacity-70 mb-1 flex items-center justify-between gap-3">
                        <span>
                          {item.speaker === 'farmer'
                            ? t('You', 'آپ')
                            : t('Agronomist', 'ماہرِ زراعت')}
                        </span>
                        <span className="font-latin text-[10px]">{item.timestamp}</span>
                      </div>
                      <p dir="auto">{item.text}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={transcriptEndRef} />
            </div>

            {/* Quick Tap Topics / Silent Field Input when on call */}
            {status === 'connected' ? (
              <div className="pt-3 border-t border-[#D3C7AE] space-y-2.5 shrink-0">
                <div className="flex flex-wrap gap-1.5">
                  {quickTopics.slice(0, 2).map((qt) => (
                    <button
                      key={qt}
                      type="button"
                      onClick={() => sendLiveTopic(qt)}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] hover:border-[#173F32] text-[#173F32] transition-colors"
                    >
                      {qt}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleTextSteerSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={textSteer}
                    onChange={(e) => setTextSteer(e.target.value)}
                    dir="auto"
                    placeholder={t('Send a note during the call...', 'کال کے دوران پیغام بھیجیں...')}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-xs sm:text-sm focus:outline-none focus:border-[#173F32]"
                  />
                  <button
                    type="submit"
                    disabled={!textSteer.trim()}
                    aria-label={t('Send', 'بھیجیں')}
                    className="p-2.5 rounded-xl bg-[#173F32] text-[#EDE6D6] hover:bg-[#0F2B22] disabled:opacity-45"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="pt-3 border-t border-[#D3C7AE] flex flex-wrap items-center justify-between gap-2 text-xs text-[#245746] shrink-0">
                <Link
                  to="/disease-detection"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#173F32] hover:underline"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{t('Need to inspect a leaf photo?', 'پتے کی تصویر جانچنی ہے؟')}</span>
                </Link>
                <Link
                  to="/crops"
                  className="inline-flex items-center gap-1 font-semibold text-[#173F32] hover:underline"
                >
                  <span>{t('Crop Library', 'فصلوں کی لائبریری')}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
