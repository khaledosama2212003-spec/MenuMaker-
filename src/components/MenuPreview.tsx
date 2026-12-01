import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  LayoutGrid,
  Loader2,
  MessageCircle,
  Monitor,
  Printer,
  Smartphone,
} from 'lucide-react';
import { Language, MenuData } from '../types/menu';
import { getCopy } from '../utils/i18n';
import { MENU_THEMES } from '../utils/themes';
import { buildWhatsAppShareHref } from '../utils/shortLink';
import { downloadMenuAsImage } from '../utils/menuExporter';
import { CustomerMenuView } from './CustomerMenuView';

interface MenuPreviewProps {
  menu: MenuData;
  lang: Language;
  shortLinkUrl: string;
  testLinkUrl: string;
  onChangeLang: (lang: Language) => void;
  onOpenDesignImages: () => void;
  onVerifyAndRepairLink: () => {
    testUrl: string;
    shortUrl: string;
    repaired: boolean;
  };
}

export function MenuPreview({
  menu,
  lang,
  shortLinkUrl,
  testLinkUrl,
  onChangeLang,
  onOpenDesignImages,
  onVerifyAndRepairLink,
}: MenuPreviewProps) {
  const copy = getCopy(lang);
  const theme = MENU_THEMES[menu.theme];
  const isRtl = lang === 'ar';

  const [viewportMode, setViewportMode] = useState<'full' | 'mobile'>('full');
  const [copiedLink, setCopiedLink] = useState(false);
  const [linkBrokenFixing, setLinkBrokenFixing] = useState(false);
  const [linkTestedWorks, setLinkTestedWorks] = useState(false);
  const [downloadingImage, setDownloadingImage] = useState(false);

  const effectiveLang: Language =
    menu.menuLanguageMode === 'ar'
      ? 'ar'
      : menu.menuLanguageMode === 'en'
      ? 'en'
      : lang;

  const restaurantName =
    effectiveLang === 'ar'
      ? menu.restaurantNameAr || menu.restaurantNameEn
      : menu.restaurantNameEn || menu.restaurantNameAr;

  const whatsappShareHref = buildWhatsAppShareHref(
    shortLinkUrl,
    restaurantName,
    effectiveLang
  );

  const handleCopyVerifiedLink = async () => {
    const verified = onVerifyAndRepairLink();
    if (verified.repaired) {
      setLinkBrokenFixing(true);
      setTimeout(() => setLinkBrokenFixing(false), 3200);
    } else {
      setLinkTestedWorks(true);
      setTimeout(() => setLinkTestedWorks(false), 2400);
    }
    try {
      await navigator.clipboard.writeText(verified.shortUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Clipboard fallback
    }
  };

  const handleDownloadImage = async () => {
    if (downloadingImage) return;
    setDownloadingImage(true);
    try {
      await downloadMenuAsImage(menu, effectiveLang);
    } finally {
      setDownloadingImage(false);
    }
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col bg-slate-100 min-h-screen">
      {/* Owner Preview Action Bar (Hidden when printing PDF) */}
      <div className="no-print sticky top-0 z-20 px-4 sm:px-6 py-3 bg-white/95 backdrop-blur-sm border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center rounded-xl p-1 bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setViewportMode('full')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewportMode === 'full'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.desktopFrame}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewportMode === 'mobile'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.mobileFrame}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenDesignImages}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.designMenuImages}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.printPdfBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={downloadingImage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            {downloadingImage ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {downloadingImage ? copy.downloadingImage : copy.downloadMenuImage}
            </span>
          </button>

          <a
            href={testLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              const verified = onVerifyAndRepairLink();
              e.currentTarget.href = verified.testUrl;
              if (verified.repaired) {
                setLinkBrokenFixing(true);
                setTimeout(() => setLinkBrokenFixing(false), 3200);
              } else {
                setLinkTestedWorks(true);
                setTimeout(() => setLinkTestedWorks(false), 2400);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.testMenuLinkBtn}</span>
          </a>

          <a
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.shareOnWhatsapp}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyVerifiedLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{copy.linkCopied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.copyCorrectLinkBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {linkBrokenFixing && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="no-print px-6 py-2 bg-red-50 border-b border-red-200 text-xs font-bold text-red-700 flex items-center justify-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{copy.linkBrokenFixingMsg}</span>
        </div>
      )}

      {linkTestedWorks && !linkBrokenFixing && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="no-print px-6 py-2 bg-emerald-50 border-b border-emerald-200 text-xs font-bold text-emerald-700 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{copy.linkWorksLabel}</span>
        </div>
      )}

      {/* Preview Stage */}
      <div className="flex-1 flex justify-center p-4 sm:p-6 lg:p-8 print:p-0">
        <div
          className={`print-full w-full transition-all duration-200 overflow-hidden self-start ${
            viewportMode === 'mobile'
              ? 'max-w-[410px] rounded-[2rem] shadow-2xl border-4 border-slate-800'
              : 'max-w-4xl rounded-2xl shadow-xl border'
          }`}
          style={{
            borderColor: viewportMode === 'mobile' ? undefined : theme.borderColor,
          }}
        >
          <CustomerMenuView
            menu={menu}
            lang={lang}
            onChangeLang={onChangeLang}
            shortCode={`preview-${menu.shortCode || 'draft'}`}
          />
        </div>
      </div>
    </main>
  );
}
