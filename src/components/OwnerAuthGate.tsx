import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Language } from '../types/menu';
import { getCopy } from '../utils/i18n';
import {
  DEFAULT_OWNER_PASSWORD,
  getOwnerPassword,
  setOwnerSessionUnlocked,
} from '../utils/shortLink';
import { LanguageSwitch } from './LanguageSwitch';

interface OwnerAuthGateProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onUnlocked: () => void;
}

export function OwnerAuthGate({
  lang,
  onChangeLang,
  onUnlocked,
}: OwnerAuthGateProps) {
  const copy = getCopy(lang);
  const isRtl = lang === 'ar';

  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = getOwnerPassword();
    if (password.trim() === expected) {
      setOwnerSessionUnlocked(true);
      setError(false);
      onUnlocked();
    } else {
      setError(true);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 ${
        isRtl ? 'font-ar' : 'font-en'
      }`}
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <span className="text-base font-extrabold text-slate-900">
            {copy.appName}
          </span>
          <LanguageSwitch lang={lang} onChange={onChangeLang} />
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                {copy.ownerLockTitle}
              </h1>
              <p className="text-xs text-slate-500">{copy.ownerLockSubtitle}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {copy.ownerPasswordLabel}
            </label>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder={copy.ownerPasswordPlaceholder}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
              autoFocus
            />
            {error && (
              <p className="mt-1.5 text-xs font-bold text-red-600">
                {copy.ownerWrongPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold transition-colors cursor-pointer"
          >
            {copy.ownerUnlockBtn}
          </button>

          <p className="text-center text-xs text-slate-500">
            {copy.ownerDefaultHint}{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-800 font-bold">
              {DEFAULT_OWNER_PASSWORD}
            </code>
          </p>
        </form>
      </div>
    </div>
  );
}
