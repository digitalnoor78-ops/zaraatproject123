import { Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageSwitchProps {
  variant?: 'header' | 'hero' | 'surface';
}

export function LanguageSwitch({ variant = 'header' }: LanguageSwitchProps) {
  const { lang, setLang } = useLanguage();

  if (variant === 'hero') {
    return (
      <div
        dir="ltr"
        className="inline-flex items-center gap-1 rounded-full bg-[#EDE6D6] border border-[#D3C7AE] p-1 shadow-sm"
        role="group"
        aria-label="Language switcher"
      >
        <span className="pl-2.5 pr-1 inline-flex items-center text-[#245746]" aria-hidden="true">
          <Globe className="w-3.5 h-3.5" />
        </span>
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`font-latin h-8 px-4 rounded-full inline-flex items-center justify-center text-xs font-semibold transition-colors whitespace-nowrap ${
            lang === 'en'
              ? 'bg-[#173F32] text-[#EDE6D6]'
              : 'text-[#173F32] hover:bg-[#D3C7AE]/60'
          }`}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => setLang('ur')}
          className={`font-urdu-label h-8 px-4 rounded-full inline-flex items-center justify-center text-sm font-semibold transition-colors whitespace-nowrap ${
            lang === 'ur'
              ? 'bg-[#173F32] text-[#EDE6D6]'
              : 'text-[#173F32] hover:bg-[#D3C7AE]/60'
          }`}
        >
          اردو
        </button>
      </div>
    );
  }

  if (variant === 'surface') {
    return (
      <div
        dir="ltr"
        className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE0] border border-[#D3C7AE] p-1"
        role="group"
        aria-label="Language switcher"
      >
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`font-latin h-8 px-3.5 rounded-full inline-flex items-center justify-center text-xs font-semibold transition-colors whitespace-nowrap ${
            lang === 'en'
              ? 'bg-[#173F32] text-[#EDE6D6]'
              : 'text-[#173F32] hover:bg-[#D3C7AE]/50'
          }`}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => setLang('ur')}
          className={`font-urdu-label h-8 px-4 rounded-full inline-flex items-center justify-center text-sm font-semibold transition-colors whitespace-nowrap ${
            lang === 'ur'
              ? 'bg-[#173F32] text-[#EDE6D6]'
              : 'text-[#173F32] hover:bg-[#D3C7AE]/50'
          }`}
        >
          اردو
        </button>
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      className="inline-flex items-center gap-0.5 rounded-full bg-[#0F2B22] border border-[#EDE6D6]/25 p-1"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`font-latin h-7 px-3 rounded-full inline-flex items-center justify-center text-xs font-semibold transition-colors whitespace-nowrap ${
          lang === 'en'
            ? 'bg-[#EDE6D6] text-[#173F32]'
            : 'text-[#EDE6D6]/85 hover:text-[#EDE6D6]'
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => setLang('ur')}
        className={`font-urdu-label h-7 px-3.5 rounded-full inline-flex items-center justify-center text-sm font-semibold transition-colors whitespace-nowrap ${
          lang === 'ur'
            ? 'bg-[#EDE6D6] text-[#173F32]'
            : 'text-[#EDE6D6]/85 hover:text-[#EDE6D6]'
        }`}
      >
        اردو
      </button>
    </div>
  );
}
