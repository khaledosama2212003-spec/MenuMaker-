import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  RotateCcw,
  Star,
} from 'lucide-react';
import { GoogleReviewSlot, Language, MenuBranch, MenuData } from '../types/menu';

export function normalizeGoogleReviewSlots(
  slots?: GoogleReviewSlot[]
): GoogleReviewSlot[] {
  const bySlot = new Map<number, GoogleReviewSlot>();
  if (Array.isArray(slots)) {
    for (const s of slots) {
      const slotNum = Number(s?.slot);
      if (slotNum >= 1 && slotNum <= 10) {
        const ratingNum = Number(s?.rating);
        bySlot.set(slotNum, {
          slot: slotNum,
          enabled: s?.enabled === true,
          customerName: typeof s?.customerName === 'string' ? s.customerName : '',
          rating:
            Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5
              ? Math.round(ratingNum)
              : 5,
          reviewText: typeof s?.reviewText === 'string' ? s.reviewText : '',
        });
      }
    }
  }

  return Array.from({ length: 10 }, (_, idx) => {
    const slotNum = idx + 1;
    return (
      bySlot.get(slotNum) || {
        slot: slotNum,
        enabled: false,
        customerName: '',
        rating: 5,
        reviewText: '',
      }
    );
  });
}

export function normalizeGoogleMapsLinks(
  links?: string[],
  branches?: MenuBranch[]
): string[] {
  const result = ['', '', ''];
  if (Array.isArray(links)) {
    for (let i = 0; i < 3; i++) {
      if (typeof links[i] === 'string') {
        result[i] = links[i];
      }
    }
  }
  if (!result[0] && Array.isArray(branches) && branches.length > 0) {
    const firstBranch = branches.find(
      (b) => (b.googleReviewsUrl || '').trim() || (b.googleMapsUrl || '').trim()
    );
    if (firstBranch) {
      result[0] = (
        firstBranch.googleReviewsUrl ||
        firstBranch.googleMapsUrl ||
        ''
      ).trim();
    }
  }
  return result;
}

function buildFallbackMapsUrl(menu: MenuData): string {
  const name = (menu.restaurantNameAr || menu.restaurantNameEn || '').trim();
  const addr = (menu.addressAr || menu.addressEn || '').trim();
  const q = [name, addr].filter(Boolean).join(' ').trim();
  if (!q) return 'https://www.google.com/maps';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function resolveOpenMapsHref(links: string[], menu: MenuData): string {
  const firstValid = links
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (firstValid) {
    if (/^https?:\/\//i.test(firstValid)) return firstValid;
    return `https://${firstValid}`;
  }
  return buildFallbackMapsUrl(menu);
}

interface GoogleReviewsManagerProps {
  menu: MenuData;
  lang: Language;
  onUpdateReviews: (
    patch: Pick<
      MenuData,
      'googleReviewsEnabled' | 'googleMapsReviewLinks' | 'googleReviewSlots'
    >,
    immediate?: boolean
  ) => void;
  saving?: boolean;
  savedAt?: number | null;
}

export function GoogleReviewsManager({
  menu,
  lang,
  onUpdateReviews,
  saving = false,
  savedAt = null,
}: GoogleReviewsManagerProps) {
  const isRtl = lang === 'ar';

  const [slots, setSlots] = useState<GoogleReviewSlot[]>(() =>
    normalizeGoogleReviewSlots(menu.googleReviewSlots)
  );
  const [sectionEnabled, setSectionEnabled] = useState<boolean>(
    menu.googleReviewsEnabled !== false
  );
  const [mapsLinks, setMapsLinks] = useState<string[]>(() =>
    normalizeGoogleMapsLinks(menu.googleMapsReviewLinks, menu.branches)
  );

  const menuIdentity = menu.id || menu.shortCode || 'current';
  const prevIdentityRef = useRef<string>(menuIdentity);

  useEffect(() => {
    if (prevIdentityRef.current !== menuIdentity) {
      prevIdentityRef.current = menuIdentity;
      setSlots(normalizeGoogleReviewSlots(menu.googleReviewSlots));
      setSectionEnabled(menu.googleReviewsEnabled !== false);
      setMapsLinks(
        normalizeGoogleMapsLinks(menu.googleMapsReviewLinks, menu.branches)
      );
    }
  }, [
    menuIdentity,
    menu.googleReviewSlots,
    menu.googleReviewsEnabled,
    menu.googleMapsReviewLinks,
    menu.branches,
  ]);

  const activeCount = useMemo(
    () => slots.filter((s) => s.enabled).length,
    [slots]
  );

  const mapsOpenHref = useMemo(
    () => resolveOpenMapsHref(mapsLinks, menu),
    [mapsLinks, menu]
  );

  const commitChange = (
    nextSlots: GoogleReviewSlot[],
    nextSectionEnabled: boolean,
    nextLinks: string[],
    immediate: boolean
  ) => {
    setSlots(nextSlots);
    setSectionEnabled(nextSectionEnabled);
    setMapsLinks(nextLinks);
    onUpdateReviews(
      {
        googleReviewSlots: nextSlots,
        googleReviewsEnabled: nextSectionEnabled,
        googleMapsReviewLinks: nextLinks,
      },
      immediate
    );
  };

  const handleToggleSlot = (slotNum: number) => {
    const next = slots.map((s) =>
      s.slot === slotNum ? { ...s, enabled: !s.enabled } : s
    );
    commitChange(next, sectionEnabled, mapsLinks, true);
  };

  const handleEnableAll = () => {
    const next = slots.map((s) => ({ ...s, enabled: true }));
    commitChange(next, sectionEnabled, mapsLinks, true);
  };

  const handleDisableAll = () => {
    const next = slots.map((s) => ({ ...s, enabled: false }));
    commitChange(next, sectionEnabled, mapsLinks, true);
  };

  const handleUpdateSlotField = (
    slotNum: number,
    patch: Partial<GoogleReviewSlot>,
    immediate = false
  ) => {
    const next = slots.map((s) => (s.slot === slotNum ? { ...s, ...patch } : s));
    commitChange(next, sectionEnabled, mapsLinks, immediate);
  };

  const handleClearSlot = (slotNum: number) => {
    const next = slots.map((s) =>
      s.slot === slotNum
        ? {
            slot: slotNum,
            enabled: false,
            customerName: '',
            rating: 5,
            reviewText: '',
          }
        : s
    );
    commitChange(next, sectionEnabled, mapsLinks, true);
  };

  const handleUpdateMapsLink = (idx: number, value: string, immediate = false) => {
    const nextLinks = [...mapsLinks];
    nextLinks[idx] = value;
    commitChange(slots, sectionEnabled, nextLinks, immediate);
  };

  return (
    <div dir="rtl" className="space-y-5 font-ar">
      {/* Top Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                تقييمات جوجل مابس
              </h2>
              <p className="text-xs font-semibold text-slate-500 tabular-nums">
                مفعل: {activeCount} / 10
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(saving || savedAt) && (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  saving ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{saving ? 'جاري الحفظ...' : 'تم الحفظ تلقائياً'}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() =>
                commitChange(slots, !sectionEnabled, mapsLinks, true)
              }
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                sectionEnabled
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              تفعيل قسم التقييمات: {sectionEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Bulk Enable / Disable Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={handleEnableAll}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors"
          >
            تفعيل الكل
          </button>
          <button
            type="button"
            onClick={handleDisableAll}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors"
          >
            إيقاف الكل
          </button>
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            املأ اللي انت عايزه بس، واللي مش مفعله مش هيظهر للعميل
          </p>
        </div>

        {/* Up to 3 Branch Google Maps Links (100% Free — No API Key) */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
              <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>روابط جوجل مابس (حتى 3 فروع — لزر فتح جوجل مابس مجاناً بدون API)</span>
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-600">
                  لينك جوجل مابس — فرع {idx + 1}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    dir="ltr"
                    value={mapsLinks[idx] || ''}
                    onChange={(e) => handleUpdateMapsLink(idx, e.target.value, false)}
                    onBlur={() => commitChange(slots, sectionEnabled, mapsLinks, true)}
                    placeholder={`https://maps.google.com/...`}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  {mapsLinks[idx]?.trim() && (
                    <a
                      href={
                        /^https?:\/\//i.test(mapsLinks[idx].trim())
                          ? mapsLinks[idx].trim()
                          : `https://${mapsLinks[idx].trim()}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`فتح فرع ${idx + 1}`}
                      className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strictly 10 Vertical Cards: تقييم 1 ... تقييم 10 */}
      <div className="space-y-4">
        {slots.map((slot) => {
          const isOn = slot.enabled;
          return (
            <div
              key={slot.slot}
              className={`rounded-2xl border p-4 sm:p-5 transition-all duration-150 space-y-3.5 ${
                isOn
                  ? 'bg-white border-slate-200 shadow-sm opacity-100'
                  : 'bg-slate-100 border-slate-200 opacity-50'
              }`}
            >
              {/* Row 1: Slot Title on Right, Toggle Switch ON/OFF + Label on Left */}
              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-200/80">
                <h3 className="text-base font-extrabold text-slate-900">
                  تقييم {slot.slot}
                </h3>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-xs font-extrabold ${
                      isOn ? 'text-emerald-700' : 'text-slate-600'
                    }`}
                  >
                    {isOn ? 'مفعل ✅' : 'متوقف ⏸️'}
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`تفعيل أو إيقاف تقييم ${slot.slot}`}
                    onClick={() => handleToggleSlot(slot.slot)}
                    className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-1 ${
                      isOn ? 'bg-emerald-600' : 'bg-slate-400'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform ${
                        isOn
                          ? isRtl
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : isRtl
                            ? '-translate-x-0.5'
                            : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Row 2: Input "اسم العميل" */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  اسم العميل
                </label>
                <input
                  type="text"
                  dir="rtl"
                  disabled={!isOn}
                  value={slot.customerName}
                  onChange={(e) =>
                    handleUpdateSlotField(
                      slot.slot,
                      { customerName: e.target.value },
                      false
                    )
                  }
                  onBlur={() =>
                    commitChange(slots, sectionEnabled, mapsLinks, true)
                  }
                  placeholder="مثال: أحمد محمد"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white disabled:bg-slate-200/70 disabled:cursor-not-allowed text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              {/* Row 3: 5 Clickable Gold/Grey Stars Selector (Default: 5) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">
                  التقييم بالنجوم
                </span>
                <div className="flex items-center gap-1" dir="ltr">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const selected = starVal <= slot.rating;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        disabled={!isOn}
                        aria-label={`${starVal} نجوم`}
                        onClick={() =>
                          handleUpdateSlotField(
                            slot.slot,
                            { rating: starVal },
                            true
                          )
                        }
                        className="p-1.5 rounded-lg hover:bg-amber-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            selected
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 fill-slate-200'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ms-2 text-xs font-extrabold text-slate-600 tabular-nums">
                    {slot.rating} / 5
                  </span>
                </div>
              </div>

              {/* Row 4: Textarea "نص التقييم" (Height: 3 lines) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نص التقييم
                </label>
                <textarea
                  rows={3}
                  dir="rtl"
                  disabled={!isOn}
                  value={slot.reviewText}
                  onChange={(e) =>
                    handleUpdateSlotField(
                      slot.slot,
                      { reviewText: e.target.value },
                      false
                    )
                  }
                  onBlur={() =>
                    commitChange(slots, sectionEnabled, mapsLinks, true)
                  }
                  placeholder="انسخ تقييم العميل من جوجل مابس والصقه هنا..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white disabled:bg-slate-200/70 disabled:cursor-not-allowed text-sm text-slate-900 resize-y focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              {/* Row 5: 2 Buttons side by side: [فتح جوجل مابس] & [مسح الخانة] */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <a
                  href={mapsOpenHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>فتح جوجل مابس</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleClearSlot(slot.slot)}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>مسح الخانة</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
