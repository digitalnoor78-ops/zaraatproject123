import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Bot, Loader2, Send, Trash2, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { getAdminSettingsDoc, saveAIChatRecord } from '../../services/firestoreService';
import { answerQuestionOffline } from '../../services/offlineAgriAssistant';
import type { LanguageCode } from '../../types/zaraa';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const SAMPLE_PROMPTS_EN = [
  'What is the best sowing window and irrigation schedule for Wheat?',
  'How do I prevent Cotton Leaf Curl Virus and control whitefly safely?',
  'Explain Zinc application timing for transplanted Rice paddy.',
  'How should I prepare soil and ridges for Spring Maize?',
];

const SAMPLE_PROMPTS_UR = [
  'گندم کی کاشت کا بہترین وقت اور پہلا پانی کب لگانا چاہیے؟',
  'کپاس میں سفید مکھی اور پتہ مروڑ وائرس سے بچاؤ کیسے کریں؟',
  'دھان کی فصل میں زنک کھاد کب اور کیسے استعمال کریں؟',
  'بہاریہ مکئی کے لیے زمین اور کھیلیاں کیسے تیار کریں؟',
];

export function AIAssistantPage() {
  const { user } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const isOnline = useOnlineStatus();
  const siteData = useSiteData();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [language, setLanguage] = useState<LanguageCode>(lang);
  const [input, setInput] = useState(initialQuery);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [systemGuidance, setSystemGuidance] = useState('');

  useEffect(() => {
    setLanguage(lang);
  }, [lang]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { aiConfigured?: boolean }) => setAiAvailable(Boolean(d.aiConfigured)))
      .catch(() => setAiAvailable(false));

    if (user) {
      getAdminSettingsDoc()
        .then((s) => {
          if (s?.aiSystemGuidance) setSystemGuidance(s.aiSystemGuidance);
        })
        .catch(() => undefined);
    }
  }, [user]);

  const selectLanguage = (next: LanguageCode) => {
    setLanguage(next);
    setLang(next);
  };

  const sendMessage = async (textToSend?: string) => {
    const queryText = (textToSend ?? input).trim();
    if (!queryText || loading) return;

    setError('');
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: queryText };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    if (!textToSend) setInput('');
    setLoading(true);

    if (!isOnline) {
      const offlineReply = answerQuestionOffline(queryText, language, siteData);
      setMessages([
        ...updatedHistory,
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
          message: queryText,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          language,
          systemGuidance,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || t('AI Assistant could not answer right now.', 'اس وقت جواب فراہم نہیں کیا جا سکا۔')
        );
      }

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply,
      };
      setMessages([...updatedHistory, modelMsg]);

      if (user) {
        saveAIChatRecord({
          userId: user.uid,
          question: queryText,
          answer: data.reply,
          language,
          mode: 'chat',
        }).catch(() => undefined);
      }
    } catch {
      const fallbackReply = answerQuestionOffline(queryText, language, siteData);
      setMessages([
        ...updatedHistory,
        { id: `m-${Date.now()}`, role: 'model', text: fallbackReply },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const prompts = language === 'ur' ? SAMPLE_PROMPTS_UR : SAMPLE_PROMPTS_EN;

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Agronomy Advisor', 'ذہین زرعی مشیر')}
            </p>
            <h1 className="font-display text-3xl font-semibold mt-1">
              {t('AI Farming Assistant', 'اے آئی زرعی مشیر')}
            </h1>
            <p className="text-sm text-[#245746] mt-1">
              {t(
                'Ask practical questions on crop selection, irrigation, fertilizer timing, pests, soil preparation, and harvesting.',
                'فصل کے انتخاب، آبپاشی، کھاد کے وقت، کیڑوں سے بچاؤ اور زمین کی تیاری کے بارے میں سوال پوچھیں۔'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => selectLanguage('en')}
              className={`font-latin px-3.5 py-2 rounded-lg text-xs font-semibold ${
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
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D3C7AE] bg-[#F3ECE0] text-xs font-semibold hover:border-[#173F32]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('Clear', 'صاف کریں')}
              </button>
            )}
          </div>
        </div>

        {!isOnline ? (
          <div className="p-4 rounded-xl bg-[#F3ECE0] border border-[#173F32]/25 text-[#173F32] text-sm">
            {t(
              'Offline Mode: Answering questions from cached crop, irrigation, fertilizer, and disease guides.',
              'آف لائن موڈ: انٹرنیٹ کے بغیر محفوظ فصل، آبپاشی، کھاد اور بیماری گائیڈز سے فوری جواب دیا جا رہا ہے۔'
            )}
          </div>
        ) : aiAvailable === false && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              {t(
                'AI credentials are not configured on the server.',
                'سرور پر اے آئی سروس اس وقت فعال نہیں ہے۔'
              )}
            </div>
          </div>
        )}

        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl flex flex-col min-h-[520px]">
          {/* Messages */}
          <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[560px]">
            {messages.length === 0 ? (
              <div className="py-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-base">
                      {language === 'ur'
                        ? 'زراعت اے آئی ماہر سے پوچھیں'
                        : 'Start a Conversation with ZARAA AI'}
                    </h2>
                    <p className="text-xs text-[#245746]">
                      {language === 'ur'
                        ? 'نیچے دیے گئے کسی سوال پر کلک کریں یا اپنا سوال لکھیں۔'
                        : 'Select a sample farming question below or type your own question.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {prompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendMessage(p)}
                      dir={language === 'ur' ? 'rtl' : 'ltr'}
                      className="text-start p-3.5 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] hover:border-[#173F32] text-sm transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'model' && (
                    <div className="w-8 h-8 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    dir="auto"
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#173F32] text-[#EDE6D6]'
                        : 'bg-[#EDE6D6] border border-[#D3C7AE] text-[#173F32]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-[#D3C7AE] text-[#173F32] flex items-center justify-center shrink-0 mt-1">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2.5 text-sm text-[#245746]">
                <Loader2 className="w-4 h-4 animate-spin" />
                {language === 'ur'
                  ? 'زراعت اے آئی جواب تیار کر رہا ہے...'
                  : 'ZARAA AI is preparing your guidance...'}
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-[#D3C7AE] flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              dir="auto"
              placeholder={
                language === 'ur'
                  ? 'فصل، آبپاشی، کھاد یا بیماری کے بارے میں سوال لکھیں...'
                  : 'Ask about wheat, rice, cotton, irrigation, fertilizers, or crop diseases...'
              }
              className="flex-1 px-4 py-3 rounded-xl bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              {language === 'ur' ? 'بھیجیں' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
