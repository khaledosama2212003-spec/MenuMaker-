import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Printer,
  X,
} from 'lucide-react';
import { Language, MenuData } from '../types/menu';
import { getCopy } from '../utils/i18n';
import { MENU_THEMES } from '../utils/themes';
import { downloadQrForPrinting, printQrPoster } from '../utils/menuExporter';
import { generateQrWithLogoDataUrl } from '../utils/qrHelper';
import { buildWhatsAppShareHref } from '../utils/shortLink';

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  shortLinkUrl: string;
  testTabUrl: string;
  menu: MenuData;
  lang: Language;
}

export function QrModal({
  isOpen,
  onClose,
  shortLinkUrl,
  testTabUrl,
  menu,
  lang,
}: QrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [printing, setPrinting] = useState(false);

  const effectiveLang: Language =
    menu.menuLanguageMode === 'ar'
      ? 'ar'
      : menu.menuLanguageMode === 'en'
      ? 'en'
      : lang;

  const copy = getCopy(lang);
  const theme = MENU_THEMES[menu.theme];
  const restaurantName =
    effectiveLang === 'ar' ? menu.restaurantNameAr : menu.restaurantNameEn;

  useEffect(() => {
    if (!isOpen || !shortLinkUrl) return;
    let active = true;
    generateQrWithLogoDataUrl(shortLinkUrl, menu.logo, 640)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation error:', err);
      });
    return () => {
      active = false;
    };
  }, [isOpen, shortLinkUrl, menu.logo]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortLinkUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleDownload = async () => {
    if (!qrDataUrl || downloading) return;
    setDownloading(true);
    try {
      await downloadQrForPrinting(
        qrDataUrl,
        restaurantName,
        menu.logo,
        effectiveLang,
        menu.theme
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = async () => {
    if (!qrDataUrl || printing) return;
    setPrinting(true);
    try {
      await printQrPoster(
        qrDataUrl,
        restaurantName,
        menu.logo,
        effectiveLang,
        menu.theme
      );
    } finally {
      setPrinting(false);
    }
  };

  const shareWaHref = buildWhatsAppShareHref(shortLinkUrl, restaurantName, effectiveLang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">{copy.qrModalTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Poster: QR with Logo in the Middle + Restaurant Name Under It */}
        <div className="p-6 flex flex-col items-center text-center">
          <div
            className="w-full rounded-2xl p-6 flex flex-col items-center border"
            style={{
              backgroundColor: theme.canvasBg,
              borderColor: theme.accentBorder,
            }}
          >
            <div className="bg-white p-3.5 rounded-2xl shadow-md mb-4">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${restaurantName}`}
                  className="w-52 h-52 block"
                />
              ) : (
                <div className="w-52 h-52 bg-slate-100 animate-pulse rounded-xl" />
              )}
            </div>

            <h3
              className="text-2xl font-extrabold tracking-tight"
              style={{ color: theme.textPrimary }}
            >
              {restaurantName}
            </h3>

            <p
              dir="ltr"
              className="mt-2 px-3 py-1 rounded-lg text-xs font-bold tracking-wide"
              style={{
                backgroundColor: theme.accentSoftBg,
                color: theme.accentBg,
              }}
            >
              {shortLinkUrl.replace(/^https?:\/\//, '')}
            </p>
          </div>

          <p className="mt-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs">
            {copy.qrModalHint}
          </p>

          <div className="mt-4 w-full flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!qrDataUrl || downloading}
                className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{copy.downloadQrBtn}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={!qrDataUrl || printing}
                className="py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>{copy.printQrBtn}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700">{copy.linkCopied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>{copy.copyCorrectLinkBtn}</span>
                  </>
                )}
              </button>

              <a
                href={testTabUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.testMenuLinkBtn}</span>
              </a>
            </div>

            <a
              href={shareWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{copy.shareOnWhatsapp}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
