import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isUrdu, t } = useLanguage();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#EDE6D6]/30 bg-[#0F2B22] text-[#EDE6D6] hover:bg-[#EDE6D6] hover:text-[#173F32] transition-colors font-semibold whitespace-nowrap ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs'
        }`}
        title={t('Install app for offline use', 'آف لائن استعمال کے لیے ایپ انسٹال کریں')}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{t('Install App', 'ایپ انسٹال')}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDE6D6]/30 bg-[#0F2B22] px-2.5 py-1.5 text-xs font-semibold text-[#EDE6D6] hover:bg-[#EDE6D6] hover:text-[#173F32] transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{t('Save App', 'ایپ محفوظ کریں')}</span>
        </button>

        {showIOSGuide && (
          <div
            dir={isUrdu ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-[#F3ECE0] text-[#173F32] border border-[#D3C7AE] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold">
                  {t('Install on iPhone / iPad', 'آئی فون / آئی پیڈ پر انسٹال کریں')}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg hover:bg-[#D3C7AE]/50"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm text-[#245746] leading-relaxed">
                <p className="flex items-center gap-2">
                  <Share className="w-4 h-4 text-[#173F32] shrink-0" />
                  <span>
                    {t(
                      '1. Tap the Share button in Safari toolbar.',
                      '۱۔ سفاری بار میں شیئر (Share) بٹن دبائیں۔'
                    )}
                  </span>
                </p>
                <p>
                  {t(
                    '2. Scroll down and tap "Add to Home Screen" for offline access.',
                    '۲۔ نیچے سکرول کریں اور آف لائن استعمال کے لیے "Add to Home Screen" منتخب کریں۔'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[#173F32] py-2.5 text-xs font-semibold text-[#EDE6D6] hover:bg-[#0F2B22]"
              >
                {t('Got it', 'سمجھ گیا')}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
