import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  Loader2,
  Maximize2,
  MessageCircle,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Send,
  Sprout,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteData } from '../contexts/SiteDataContext';
import { useAgronomistCall } from '../hooks/useAgronomistCall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getAdminSettingsDoc, saveAIChatRecord } from '../services/firestoreService';
import { answerQuestionOffline } from '../services/offlineAgriAssistant';
import type { LanguageCode } from '../types/zaraa';

interface QuickMsg {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS_EN = [
  'Best sowing time for wheat?',
  'How to prevent cotton curl virus?',
  'First irrigation timing for paddy rice?',
];

const QUICK_PROMPTS_UR = [
  'گندم کی کاشت کا بہترین وقت کیا ہے؟',
  'کپاس میں پتہ مروڑ وائرس سے بچاؤ کیسے کریں؟',
  'دھان کو پہلا پانی کب لگانا چاہیے؟',
];

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FloatingAIAssistant() {
  const { user } = useAuth();
  const { lang, setLang, isUrdu, t } = useLanguage();
  const isOnline = useOnlineStatus();
  const siteData = useSiteData();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'call'>('chat');
  const [callLang, setCallLang] = useState<LanguageCode>(lang);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<QuickMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [systemGuidance, setSystemGuidance] = useState('');
  const [callInput, setCallInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const callScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCallLang(lang);
  }, [lang]);

  const {
    status: callStatus,
    error: callError,
    micNotice,
    durationSeconds,
    isMicMuted,
    isSpeakerMuted,
    isAgronomistSpeaking,
    micLevel,
    aiLevel,
    transcript: callTranscript,
    startCall,
    endCall,
    interruptAgronomist,
    finishSpeakingNow,
    toggleMicMute,
    toggleSpeakerMute,
    sendLiveTopic,
  } = useAgronomistCall();

  const isCallActive =
    callStatus === 'requesting_mic' ||
    callStatus === 'signaling' ||
    callStatus === 'connecting' ||
    callStatus === 'connected';

  const isConnecting =
    callStatus === 'requesting_mic' ||
    callStatus === 'signaling' ||
    callStatus === 'connecting';

  useEffect(() => {
    if (user) {
      getAdminSettingsDoc()
        .then((s) => {
          if (s?.aiSystemGuidance) setSystemGuidance(s.aiSystemGuidance);
        })
        .catch(() => undefined);
    }
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open, mode]);

  useEffect(() => {
    if (callScrollRef.current) {
      callScrollRef.current.scrollTop = callScrollRef.current.scrollHeight;
    }
  }, [callTranscript, open, mode]);

  const sendQuestion = async (overrideText?: string) => {
    const q = (overrideText ?? input).trim();
    if (!q || loading) return;

    setError('');
    const userMsg: QuickMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    if (!overrideText) setInput('');
    setLoading(true);

    if (!isOnline) {
      const offlineReply = answerQuestionOffline(q, lang, siteData);
      setMessages([
        ...nextMsgs,
        { id: `m-${Date.now()}`, role: 'model', text: offlineReply },
      ]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: q,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          language: lang,
          systemGuidance,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'AI Assistant could not answer right now.');
      }

      setMessages([
        ...nextMsgs,
        { id: `m-${Date.now()}`, role: 'model', text: data.reply },
      ]);

      if (user) {
        saveAIChatRecord({
          userId: user.uid,
          question: q,
          answer: data.reply,
          language: lang,
          mode: 'chat',
        }).catch(() => undefined);
      }
    } catch {
      // Seamless local agronomy fallback if network drops mid-request
      const fallbackReply = answerQuestionOffline(q, lang, siteData);
      setMessages([
        ...nextMsgs,
        { id: `m-${Date.now()}`, role: 'model', text: fallbackReply },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion();
  };

  const quickPrompts = isUrdu ? QUICK_PROMPTS_UR : QUICK_PROMPTS_EN;
  const activeLevel = Math.max(aiLevel, micLevel * 0.85);

  return (
    <div dir="ltr" className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Floating AI Assistant + Call Agent Box */}
      {open && (
        <div
          dir={isUrdu ? 'rtl' : 'ltr'}
          className="w-[340px] sm:w-[400px] h-[540px] max-h-[82vh] bg-[#F3ECE0] text-[#173F32] border border-[#173F32]/25 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#173F32] text-[#EDE6D6] px-4 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#EDE6D6] text-[#173F32] flex items-center justify-center shrink-0">
                {mode === 'call' ? <PhoneCall className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className="leading-tight min-w-0">
                <div className="font-display font-bold text-sm truncate">
                  {t('ZARAA AI Assistant', 'زراعت اے آئی اسسٹنٹ')}
                </div>
                <div className="text-[11px] text-[#EDE6D6]/75 truncate">
                  {!isOnline
                    ? t('Offline Agronomy Guide Active', 'آف لائن زرعی رہنمائی فعال ہے')
                    : mode === 'call'
                    ? t('Live WebRTC Call Agent', 'لائیو وائس کال ایجنٹ')
                    : t('Ask any farming question', 'کھیتی باڑی کا کوئی بھی سوال پوچھیں')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={isCallActive}
                onClick={() => setLang(isUrdu ? 'en' : 'ur')}
                className={`px-2.5 py-1 rounded bg-[#0F2B22] border border-[#EDE6D6]/25 text-xs font-semibold hover:bg-[#EDE6D6] hover:text-[#173F32] transition-colors disabled:opacity-50 ${
                  isUrdu ? 'font-latin' : 'font-urdu-label'
                }`}
                title={t('Switch Language', 'زبان تبدیل کریں')}
              >
                {isUrdu ? 'English' : 'اردو'}
              </button>
              {mode === 'chat' && messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  aria-label="Clear chat"
                  className="p-1.5 rounded hover:bg-[#0F2B22]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <Link
                to={mode === 'call' ? '/call-agronomist' : '/ai-assistant'}
                onClick={() => {
                  if (mode === 'call' && isCallActive) {
                    endCall();
                  }
                  setOpen(false);
                }}
                aria-label="Open full page"
                className="p-1.5 rounded hover:bg-[#0F2B22]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
                className="p-1.5 rounded hover:bg-[#0F2B22]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs inside Ask ZARAA AI: AI Chat | Call Agent */}
          <div className="bg-[#0F2B22] px-3 pb-2.5 pt-1 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'chat'
                  ? 'bg-[#EDE6D6] text-[#173F32]'
                  : 'text-[#EDE6D6]/80 hover:bg-[#173F32]'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t('AI Chat', 'اے آئی چیٹ')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('call')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'call'
                  ? 'bg-[#EDE6D6] text-[#173F32]'
                  : 'text-[#EDE6D6]/80 hover:bg-[#173F32]'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{t('Call Agent', 'کال ایجنٹ')}</span>
              {isCallActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </button>
          </div>

          {mode === 'chat' ? (
            <>
              {/* Chat Thread */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#EDE6D6]"
              >
                {messages.length === 0 ? (
                  <div className="space-y-4 py-2">
                    <div className="text-xs text-[#245746] px-1">
                      <div className="flex items-center gap-2 font-semibold text-[#173F32] mb-1">
                        <Sprout className="w-4 h-4" />
                        <span>{t('Start the conversation', 'خود گفتگو شروع کریں')}</span>
                      </div>
                      <p>
                        {t(
                          'Type your farming question below or pick a quick topic to begin.',
                          'اپنا سوال نیچے لکھیں یا کسی موضوع پر کلک کر کے خود بات شروع کریں۔'
                        )}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#245746]">
                        {t('Quick Questions', 'فوری سوالات')}
                      </div>
                      {quickPrompts.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => sendQuestion(p)}
                          className="w-full text-start px-3 py-2 rounded-xl bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] text-xs font-medium text-[#173F32] transition-colors"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-[#173F32] text-[#EDE6D6]'
                            : 'bg-[#F3ECE0] border border-[#D3C7AE] text-[#173F32]'
                        }`}
                        dir="auto"
                      >
                        {m.text}
                      </div>
                    </div>
                  ))
                )}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-[#245746] px-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t('ZARAA AI is thinking...', 'زراعت اے آئی جواب تیار کر رہا ہے...')}</span>
                  </div>
                )}

                {error && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs">
                    {error}
                  </div>
                )}
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="p-3 bg-[#F3ECE0] border-t border-[#D3C7AE] flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t(
                    'Type your question here...',
                    'اپنا سوال یہاں لکھیں...'
                  )}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-xs sm:text-sm text-[#173F32] focus:outline-none focus:border-[#173F32]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send question"
                  className="p-2.5 rounded-xl bg-[#173F32] text-[#EDE6D6] hover:bg-[#0F2B22] disabled:opacity-45 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            /* Embedded Live WebRTC Call Agent Inside Ask ZARAA AI */
            <div className="flex-1 flex flex-col bg-[#EDE6D6] overflow-hidden">
              <div className="bg-[#0F2B22] text-[#EDE6D6] px-4 py-4 flex flex-col items-center text-center space-y-2.5 shrink-0">
                {/* Explicit Call Voice Language Selector */}
                <div className="inline-flex items-center p-0.5 rounded-full bg-[#173F32] border border-[#EDE6D6]/20" dir="ltr">
                  <button
                    type="button"
                    disabled={isCallActive}
                    onClick={() => setCallLang('ur')}
                    className={`font-urdu-label px-3 py-0.5 rounded-full text-xs font-semibold transition-colors disabled:opacity-55 ${
                      callLang === 'ur'
                        ? 'bg-[#EDE6D6] text-[#173F32]'
                        : 'text-[#EDE6D6]/80 hover:text-[#EDE6D6]'
                    }`}
                  >
                    اردو آواز
                  </button>
                  <button
                    type="button"
                    disabled={isCallActive}
                    onClick={() => setCallLang('en')}
                    className={`font-latin px-3 py-1 rounded-full text-[11px] font-semibold transition-colors disabled:opacity-55 ${
                      callLang === 'en'
                        ? 'bg-[#EDE6D6] text-[#173F32]'
                        : 'text-[#EDE6D6]/80 hover:text-[#EDE6D6]'
                    }`}
                  >
                    English Voice
                  </button>
                </div>

                <div className="relative flex items-center justify-center w-20 h-20">
                  <div
                    className="absolute inset-0 rounded-full bg-[#EDE6D6]/15 transition-transform duration-150"
                    style={{
                      transform: `scale(${callStatus === 'connected' ? 1 + activeLevel * 0.25 : 1})`,
                    }}
                  />
                  <button
                    type="button"
                    disabled={isConnecting}
                    onClick={() =>
                      isCallActive
                        ? endCall()
                        : startCall({ language: callLang, cropFocus: 'General Agronomy' })
                    }
                    className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      isConnecting
                        ? 'bg-[#EDE6D6]/20 text-[#EDE6D6] cursor-wait'
                        : isCallActive
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-[#EDE6D6] hover:bg-[#F3ECE0] text-[#173F32]'
                    }`}
                    aria-label={isCallActive ? t('End Call', 'کال بند کریں') : t('Start Call', 'کال شروع کریں')}
                  >
                    {isConnecting ? (
                      <Loader2 className="w-7 h-7 animate-spin" />
                    ) : isCallActive ? (
                      <PhoneOff className="w-7 h-7" />
                    ) : (
                      <PhoneCall className="w-7 h-7" />
                    )}
                  </button>
                </div>

                <div className="space-y-0.5">
                  <div className="text-sm font-semibold">
                    {callStatus === 'connected'
                      ? isAgronomistSpeaking
                        ? t('Agronomist Speaking', 'ماہرِ زراعت بول رہے ہیں')
                        : isMicMuted
                        ? t('Microphone Muted', 'مائیکروفون بند ہے')
                        : t('Listening — Speak Now', 'کال جاری ہے — بات کریں')
                      : isConnecting
                      ? t('Connecting call...', 'کال ملائی جا رہی ہے...')
                      : t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}
                  </div>
                  <div className="font-mono text-xs text-[#EDE6D6]/75 tabular-nums">
                    {formatDuration(durationSeconds)}
                  </div>
                </div>

                {isCallActive ? (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={toggleMicMute}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                        isMicMuted
                          ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                          : 'bg-[#173F32] border-[#EDE6D6]/25 text-[#EDE6D6]'
                      }`}
                    >
                      {isMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{isMicMuted ? t('Unmute', 'کھولیں') : t('Mute', 'میوٹ')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleSpeakerMute}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                        isSpeakerMuted
                          ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                          : 'bg-[#173F32] border-[#EDE6D6]/25 text-[#EDE6D6]'
                      }`}
                    >
                      {isSpeakerMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeakerMuted ? t('Audio Off', 'آواز بند') : t('Speaker', 'سپیکر')}</span>
                    </button>
                    {isAgronomistSpeaking ? (
                      <button
                        type="button"
                        onClick={interruptAgronomist}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs font-semibold hover:bg-[#F3ECE0]"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>{t('Speak', 'بولیں')}</span>
                      </button>
                    ) : !isMicMuted ? (
                      <button
                        type="button"
                        onClick={finishSpeakingNow}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs font-semibold hover:bg-[#F3ECE0]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{t('Get Reply', 'جواب لیں')}</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={endCall}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                    >
                      <PhoneOff className="w-3.5 h-3.5" />
                      <span>{t('End', 'بند')}</span>
                    </button>
                  </div>
                ) : !isOnline ? (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] text-amber-200 max-w-xs">
                      {t(
                        'Live voice calls need internet. Switch to Offline AI Chat or Voice Guide for instant local crop help.',
                        'لائیو وائس کال کے لیے انٹرنیٹ ضروری ہے، تاہم آپ آف لائن اے آئی چیٹ یا وائس گائیڈ استعمال کر سکتے ہیں۔'
                      )}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMode('chat')}
                        className="px-4 py-1.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs font-semibold"
                      >
                        {t('Use Offline Chat', 'آف لائن چیٹ کھولیں')}
                      </button>
                      <Link
                        to="/voice-guide"
                        onClick={() => setOpen(false)}
                        className="px-4 py-1.5 rounded-full border border-[#EDE6D6]/40 text-[#EDE6D6] text-xs font-semibold"
                      >
                        {t('Voice Guide', 'وائس گائیڈ')}
                      </Link>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isConnecting}
                    onClick={() =>
                      startCall({ language: callLang, cropFocus: 'General Agronomy' })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs font-semibold hover:bg-[#F3ECE0] transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{t('Start Voice Call', 'صوتی کال شروع کریں')}</span>
                  </button>
                )}
              </div>

              <div ref={callScrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                {micNotice && !callError && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] flex items-start gap-2">
                    <MicOff className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{micNotice}</span>
                  </div>
                )}

                {callError && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{callError}</span>
                    </div>
                    {!isCallActive && (
                      <button
                        type="button"
                        onClick={() => startCall({ language: callLang, cropFocus: 'General Agronomy' })}
                        className="px-2.5 py-1 rounded-full bg-[#173F32] text-[#EDE6D6] text-[11px] font-semibold shrink-0"
                      >
                        {t('Retry', 'دوبارہ')}
                      </button>
                    )}
                  </div>
                )}

                {callTranscript.length === 0 ? (
                  <div className="text-center py-6 px-3 space-y-2">
                    <p className="text-xs text-[#245746] leading-relaxed">
                      {callStatus === 'connected'
                        ? t(
                            'Call is connected. Speak your question or type below to hear ZARAA AI reply aloud.',
                            'کال جڑ چکی ہے۔ بولیں یا نیچے سوال لکھ کر آواز میں جواب سنیں۔'
                          )
                        : t(
                            'Tap Start Voice Call to talk live with ZARAA’s AI agricultural advisor about crops, irrigation, or diseases.',
                            'فصلوں، آبپاشی یا بیماریوں کے بارے میں لائیو صوتی مشورے کے لیے کال شروع کریں۔'
                          )}
                    </p>
                    <Link
                      to="/call-agronomist"
                      onClick={() => {
                        if (isCallActive) endCall();
                        setOpen(false);
                      }}
                      className="inline-block text-xs font-semibold text-[#173F32] underline underline-offset-4"
                    >
                      {t('Open Full Call Studio', 'مکمل کال اسکرین کھولیں')}
                    </Link>
                  </div>
                ) : (
                  callTranscript.map((item) => (
                    <div
                      key={item.id}
                      className={`flex ${item.speaker === 'farmer' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                          item.speaker === 'farmer'
                            ? 'bg-[#173F32] text-[#EDE6D6]'
                            : 'bg-[#F3ECE0] border border-[#D3C7AE] text-[#173F32]'
                        }`}
                        dir="auto"
                      >
                        {item.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {callStatus === 'connected' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = callInput.trim();
                    if (!clean) return;
                    sendLiveTopic(clean);
                    setCallInput('');
                  }}
                  className="p-2.5 bg-[#F3ECE0] border-t border-[#D3C7AE] flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={callInput}
                    onChange={(e) => setCallInput(e.target.value)}
                    dir="auto"
                    placeholder={t('Ask on call (text → voice)...', 'کال پر سوال لکھیں (آواز میں جواب سنیں)...')}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-xs text-[#173F32] focus:outline-none focus:border-[#173F32]"
                  />
                  <button
                    type="submit"
                    disabled={!callInput.trim()}
                    aria-label={t('Send on call', 'بھیجیں')}
                    className="p-2 rounded-xl bg-[#173F32] text-[#EDE6D6] hover:bg-[#0F2B22] disabled:opacity-45 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Single Unified Corner Trigger Button (Includes Active Call Status if minimized) */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI Assistant' : 'Open Ask ZARAA AI'}
        className="group inline-flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-[#173F32] text-[#EDE6D6] border-2 border-[#EDE6D6] shadow-2xl hover:bg-[#0F2B22] transition-all"
      >
        {open ? (
          <X className="w-6 h-6" />
        ) : isCallActive ? (
          <>
            <PhoneCall className="w-5 h-5 text-emerald-300 animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold px-1 tabular-nums">
              {t('On Call', 'کال جاری')} · {formatDuration(durationSeconds)}
            </span>
          </>
        ) : (
          <>
            <MessageCircle className="w-6 h-6" />
            <span className="text-xs sm:text-sm font-semibold px-1">
              {t('Ask ZARAA AI', 'زرعی مشورہ لیں')}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
