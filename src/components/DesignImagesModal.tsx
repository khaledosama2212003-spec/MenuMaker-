import { useEffect, useState } from 'react';
import { Download, FolderArchive, Image as ImageIcon, Loader2, X } from 'lucide-react';
import { Language, MenuData } from '../types/menu';
import { getCopy } from '../utils/i18n';
import {
  downloadPostersAsZip,
  generateAllCategoryPosters,
  GeneratedCategoryPoster,
  SocialImageFormat,
  triggerDataUrlDownload,
} from '../utils/socialImageDesigner';

interface DesignImagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  menu: MenuData;
  lang: Language;
}

export function DesignImagesModal({
  isOpen,
  onClose,
  menu,
  lang,
}: DesignImagesModalProps) {
  const copy = getCopy(lang);
  const isRtl = lang === 'ar';

  const [format, setFormat] = useState<SocialImageFormat>('story');
  const [includeContact, setIncludeContact] = useState<boolean>(false);
  const [posters, setPosters] = useState<GeneratedCategoryPoster[]>([]);
  const [isRendering, setIsRendering] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const effectiveLang: Language =
    menu.menuLanguageMode === 'ar'
      ? 'ar'
      : menu.menuLanguageMode === 'en'
      ? 'en'
      : lang;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsRendering(true);

    generateAllCategoryPosters(menu, effectiveLang, includeContact)
      .then((result) => {
        if (active) setPosters(result);
      })
      .finally(() => {
        if (active) setIsRendering(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, menu, lang, includeContact]);

  if (!isOpen) return null;

  const filteredPosters = posters.filter((p) => p.format === format);

  const handleDownloadAllZip = async () => {
    if (!posters.length || isZipping) return;
    setIsZipping(true);
    try {
      await downloadPostersAsZip(posters, menu, lang);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs"
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
              {copy.designImagesTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 truncate">
              {copy.designImagesSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2 Download Style Options (Clean vs With Contact) */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIncludeContact(false)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              !includeContact
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {copy.cleanImagesOption}
          </button>

          <button
            type="button"
            onClick={() => setIncludeContact(true)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              includeContact
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {copy.contactImagesOption}
          </button>
        </div>

        {/* Format Tabs & ZIP Download Bar */}
        <div className="px-5 sm:px-6 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setFormat('story')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                format === 'story'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {copy.statusFormatLabel}
            </button>
            <button
              type="button"
              onClick={() => setFormat('post')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                format === 'post'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {copy.facebookFormatLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={isRendering || isZipping || posters.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {isZipping ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <FolderArchive className="w-4 h-4 shrink-0" />
            )}
            <span>{isZipping ? copy.creatingZip : copy.downloadAllZip}</span>
          </button>
        </div>

        {/* Generated Images Gallery */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 bg-slate-100">
          {isRendering ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-600">
              <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
              <p className="text-sm font-bold">{copy.generatingImages}</p>
            </div>
          ) : filteredPosters.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              {copy.emptyCategory}
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                format === 'story'
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {filteredPosters.map((poster) => (
                <div
                  key={`${poster.categoryId}-${poster.format}-${includeContact}`}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="bg-slate-950 flex items-center justify-center p-3">
                    {poster.dataUrl ? (
                      <img
                        src={poster.dataUrl}
                        alt={poster.categoryName}
                        className={`w-full rounded-xl object-contain shadow-md ${
                          format === 'story' ? 'max-h-[420px]' : 'max-h-[340px]'
                        }`}
                      />
                    ) : (
                      <div className="py-20 text-slate-400">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-slate-100">
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {poster.categoryName}
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {poster.width} × {poster.height} PNG
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        triggerDataUrlDownload(poster.dataUrl, poster.filename)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>{copy.downloadSingleImage}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
