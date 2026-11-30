import { WifiOff } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { isUrdu, t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-[#0F2B22] border border-[#EDE6D6]/30 px-3.5 py-2 text-xs font-semibold text-[#EDE6D6] shadow-xl"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span>
        {t(
          'Offline Mode — Cached guides & tools ready',
          'آف لائن موڈ — محفوظ رہنمائی اور کیلکولیٹر دستیاب ہیں'
        )}
      </span>
    </div>
  );
}
