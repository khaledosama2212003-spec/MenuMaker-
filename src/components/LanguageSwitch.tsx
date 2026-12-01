import { Language } from '../types/menu';

interface LanguageSwitchProps {
  lang: Language;
  onChange: (lang: Language) => void;
  variant?: 'light' | 'dark' | 'themed';
  themedBg?: string;
  themedActiveBg?: string;
  themedActiveText?: string;
  themedInactiveText?: string;
  themedBorder?: string;
}

export function LanguageSwitch({
  lang,
  onChange,
  variant = 'light',
  themedBg,
  themedActiveBg,
  themedActiveText,
  themedInactiveText,
  themedBorder,
}: LanguageSwitchProps) {
  const isThemed = variant === 'themed';

  return (
    <div
      role="group"
      aria-label="Language switch"
      dir="ltr"
      className={`inline-flex items-center rounded-xl p-1 shrink-0 border transition-colors ${
        isThemed
          ? ''
          : variant === 'dark'
          ? 'bg-zinc-900 border-zinc-700'
          : 'bg-slate-100 border-slate-200'
      }`}
      style={
        isThemed
          ? {
              backgroundColor: themedBg,
              borderColor: themedBorder,
            }
          : undefined
      }
    >
      <button
        type="button"
        onClick={() => onChange('ar')}
        className={`px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer font-ar ${
          !isThemed
            ? lang === 'ar'
              ? variant === 'dark'
                ? 'bg-amber-400 text-zinc-950 shadow-sm'
                : 'bg-white text-slate-900 shadow-sm'
              : variant === 'dark'
              ? 'text-zinc-300 hover:text-white'
              : 'text-slate-600 hover:text-slate-900'
            : 'shadow-none'
        }`}
        style={
          isThemed
            ? {
                backgroundColor: lang === 'ar' ? themedActiveBg : 'transparent',
                color: lang === 'ar' ? themedActiveText : themedInactiveText,
              }
            : undefined
        }
      >
        عربي
      </button>
      <button
        type="button"
        onClick={() => onChange('en')}
        className={`px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer font-en ${
          !isThemed
            ? lang === 'en'
              ? variant === 'dark'
                ? 'bg-amber-400 text-zinc-950 shadow-sm'
                : 'bg-white text-slate-900 shadow-sm'
              : variant === 'dark'
              ? 'text-zinc-300 hover:text-white'
              : 'text-slate-600 hover:text-slate-900'
            : 'shadow-none'
        }`}
        style={
          isThemed
            ? {
                backgroundColor: lang === 'en' ? themedActiveBg : 'transparent',
                color: lang === 'en' ? themedActiveText : themedInactiveText,
              }
            : undefined
        }
      >
        English
      </button>
    </div>
  );
}
