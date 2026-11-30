import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteData } from '../contexts/SiteDataContext';

const URDU_DEFAULT_MAP: Record<string, string> = {
  'ann-1': 'گندم کی رہنمائی: بوائی کے 21 دن بعد پہلا پانی لگانا مضبوط جڑوں اور شگوفوں کے لیے نہایت اہم ہے۔',
  'ann-2': 'پتے کی بیماری کی تشخیص: متاثرہ پتے کی صاف تصویر اپلوڈ کریں اور زنگ یا جھلساؤ کا فوری معائنہ کروائیں۔',
  'ann-3': 'اردو وائس گائیڈ دستیاب ہے — کھیت سے بول کر کاشتکاری کے تمام سوالات کے جواب سنیں۔',
};

function getAnnouncementText(id: string, message: string, isUrdu: boolean): string {
  if (!isUrdu) return message;
  if (URDU_DEFAULT_MAP[id]) return URDU_DEFAULT_MAP[id];
  if (/[\u0600-\u06FF]/.test(message)) return message;
  const lower = message.toLowerCase();
  if (lower.includes('wheat') || lower.includes('rabi')) {
    return URDU_DEFAULT_MAP['ann-1'];
  }
  if (lower.includes('disease') || lower.includes('leaf') || lower.includes('rust')) {
    return URDU_DEFAULT_MAP['ann-2'];
  }
  if (lower.includes('voice') || lower.includes('urdu')) {
    return URDU_DEFAULT_MAP['ann-3'];
  }
  return 'زراعت کاشتکاری مرکز: فصلوں کی مکمل رہنمائی، موسمی کیلنڈر اور بیماریوں کی بروقت تشخیص دستیاب ہے۔';
}

export function AnnouncementBar() {
  const { announcements } = useSiteData();
  const { isUrdu } = useLanguage();

  const activeItems = useMemo(
    () =>
      announcements
        .filter((item) => item.enabled)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [announcements]
  );

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeItems.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeItems.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeItems.length, paused]);

  useEffect(() => {
    if (index >= activeItems.length) {
      setIndex(0);
    }
  }, [activeItems.length, index]);

  if (activeItems.length === 0) return null;
  const current = activeItems[index];
  const displayMessage = getAnnouncementText(current.id, current.message, isUrdu);

  const goPrev = () =>
    setIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length);
  const goNext = () =>
    setIndex((prev) => (prev + 1) % activeItems.length);

  return (
    <div
      className="bg-[#0F2B22] text-[#EDE6D6] border-b border-[#EDE6D6]/12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[44px] py-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={isUrdu ? goNext : goPrev}
          aria-label={isUrdu ? 'پچھلا اعلان' : 'Previous announcement'}
          className="p-1.5 rounded-full text-[#EDE6D6]/70 hover:text-[#EDE6D6] hover:bg-[#173F32] transition-colors shrink-0"
        >
          {isUrdu ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        <div
          key={`${current.id}-${index}-${isUrdu}`}
          dir={isUrdu ? 'rtl' : 'ltr'}
          className={`animate-announcement flex-1 text-center px-2 ${
            isUrdu ? 'text-[15px] leading-[1.85]' : 'text-xs sm:text-[13px] leading-snug'
          }`}
        >
          {current.link ? (
            <Link
              to={current.link}
              className="hover:underline underline-offset-4 text-[#EDE6D6]/95 hover:text-[#EDE6D6] font-medium"
            >
              {displayMessage}
            </Link>
          ) : (
            <span className="text-[#EDE6D6]/95 font-medium">{displayMessage}</span>
          )}
        </div>

        <button
          type="button"
          onClick={isUrdu ? goPrev : goNext}
          aria-label={isUrdu ? 'اگلا اعلان' : 'Next announcement'}
          className="p-1.5 rounded-full text-[#EDE6D6]/70 hover:text-[#EDE6D6] hover:bg-[#173F32] transition-colors shrink-0"
        >
          {isUrdu ? (
            <ChevronLeft className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
