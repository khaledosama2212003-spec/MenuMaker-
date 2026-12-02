import { useEffect, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Language } from '../types/menu';
import { getCopy } from '../utils/i18n';
import {
  apiGetAdminStatus,
  apiLoginAdmin,
  apiSetupAdminPassword,
} from '../utils/apiClient';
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

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiGetAdminStatus()
      .then((status) => {
        if (!active) return;
        setIsConfigured(status.configured);
        if (status.authenticated) {
          onUnlocked();
        }
      })
      .catch(() => {
        if (!active) return;
        setIsConfigured(true);
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [onUnlocked]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = password.trim();
    if (!trimmed) return;
    if (!isConfigured && trimmed.length < 6) {
      setErrorMsg(copy.ownerPasswordMinLength);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const result = isConfigured
        ? await apiLoginAdmin(trimmed)
        : await apiSetupAdminPassword(trimmed);

      if (result.ok && result.token) {
        onUnlocked();
      } else {
        setErrorMsg(result.error || copy.ownerWrongPassword);
      }
    } catch {
      setErrorMsg(copy.ownerWrongPassword);
    } finally {
      setSubmitting(false);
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

        {checkingStatus ? (
          <div className="p-8 text-center text-sm font-semibold text-slate-500">
            {isRtl ? 'جاري التحقق...' : 'Checking security status...'}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                {isConfigured ? (
                  <Lock className="w-5 h-5" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">
                  {isConfigured ? copy.ownerLockTitle : copy.ownerSetupTitle}
                </h1>
                <p className="text-xs text-slate-500">
                  {isConfigured
                    ? copy.ownerLockSubtitle
                    : copy.ownerSetupSubtitle}
                </p>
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
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={copy.ownerPasswordPlaceholder}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                autoFocus
              />
              {errorMsg && (
                <p className="mt-1.5 text-xs font-bold text-red-600">
                  {errorMsg}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-extrabold transition-colors cursor-pointer"
            >
              {isConfigured ? copy.ownerUnlockBtn : copy.ownerSetupBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
