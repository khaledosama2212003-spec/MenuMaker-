import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Search,
  ShoppingBag,
  Star,
  Truck,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { CustomerThemeId, Language, MenuData, ThemeId } from '../types/menu';
import { CUSTOMER_THEME_IDS, MENU_THEMES } from '../utils/themes';
import {
  buildGoogleMapsHref,
  buildTelHref,
  buildWhatsAppHref,
  isRestaurantOpenNow,
} from '../utils/phone';
import { generateQrWithLogoDataUrl } from '../utils/qrHelper';
import {
  buildShortMenuLink,
  loadCustomerTheme,
  resolveWelcomePhrase,
  saveCustomerTheme,
} from '../utils/shortLink';
import { LanguageSwitch } from './LanguageSwitch';

interface CustomerMenuViewProps {
  menu: MenuData;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  shortCode: string;
}

const CUSTOMER_LABELS = {
  ar: {
    chooseColor: 'اختار اللون',
    all: 'الكل',
    viewMenu: 'شوف المنيو',
    bestSeller: 'الأكثر مبيعا',
    soldOut: 'خلصان',
    currency: 'جنيه',
    callNow: 'اتصل الآن',
    orderNow: 'اطلب الآن',
    searchPlaceholder: 'ابحث عن صنف...',
    openNow: 'مفتوح الآن',
    closedNow: 'مغلق الآن',
    delivery: 'توصيل',
    takeaway: 'تيك أواي',
    dineIn: 'صالة',
    minOrder: 'الحد الأدنى',
    deliveryFee: 'التوصيل',
    galleryTitle: 'معرض الصور',
    contactTitle: 'تواصل معنا',
    ourLocationTitle: 'موقعنا',
    branchesTitle: 'الفروع',
    branchCall: 'اتصال',
    branchWhatsapp: 'واتساب',
    copyAddress: 'نسخ العنوان',
    addressCopied: 'تم النسخ',
    whatsappDirect: 'واتساب',
    scanToShare: 'امسح عشان تشارك المنيو',
    unavailableTitle: 'المنيو ده مش متاح',
    unavailableDesc: 'يرجى التواصل مع المطعم مباشرة.',
  },
  en: {
    chooseColor: 'Choose Color',
    all: 'All',
    viewMenu: 'View Menu',
    bestSeller: 'Best Seller',
    soldOut: 'Sold Out',
    currency: 'EGP',
    callNow: 'Call Now',
    orderNow: 'Order Now',
    searchPlaceholder: 'Search menu items...',
    openNow: 'Open Now',
    closedNow: 'Closed',
    delivery: 'Delivery',
    takeaway: 'Takeaway',
    dineIn: 'Dine In',
    minOrder: 'Min Order',
    deliveryFee: 'Delivery Fee',
    galleryTitle: 'Photo Gallery',
    contactTitle: 'Contact Us',
    ourLocationTitle: 'Our Location',
    branchesTitle: 'Branches',
    branchCall: 'Call',
    branchWhatsapp: 'WhatsApp',
    copyAddress: 'Copy Address',
    addressCopied: 'Copied',
    whatsappDirect: 'WhatsApp',
    scanToShare: 'Scan to share menu',
    unavailableTitle: 'This menu is not available',
    unavailableDesc: 'Please contact the restaurant directly.',
  },
} as const;

export function CustomerMenuView({
  menu,
  lang,
  onChangeLang,
  shortCode,
}: CustomerMenuViewProps) {
  // FEATURE 7: Admin Menu Language Mode enforces Arabic Only, English Only, or Both
  const langMode = menu.menuLanguageMode || 'both';
  const effectiveLang: Language =
    langMode === 'ar' ? 'ar' : langMode === 'en' ? 'en' : lang;
  const isRtl = effectiveLang === 'ar';
  const labels = CUSTOMER_LABELS[effectiveLang];

  // FEATURE 6: Colors - Fixed to admin default unless allowCustomerColorChoice is explicitly ON
  const allowColorChoice = menu.allowCustomerColorChoice === true;

  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(() => {
    if (allowColorChoice) {
      const saved = loadCustomerTheme(shortCode);
      if (saved && MENU_THEMES[saved]) return saved;
    }
    return menu.theme;
  });

  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [bottomQrUrl, setBottomQrUrl] = useState<string>('');

  const colorDropdownRef = useRef<HTMLDivElement>(null);
  const categoriesAnchorRef = useRef<HTMLDivElement>(null);
  const galleryScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!allowColorChoice) {
      setSelectedTheme(menu.theme);
      setColorMenuOpen(false);
      return;
    }
    const saved = loadCustomerTheme(shortCode);
    setSelectedTheme(saved && MENU_THEMES[saved] ? saved : menu.theme);
  }, [shortCode, menu.theme, allowColorChoice]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        colorDropdownRef.current &&
        !colorDropdownRef.current.contains(e.target as Node)
      ) {
        setColorMenuOpen(false);
      }
    }
    if (colorMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [colorMenuOpen]);

  // FEATURE 5: Only generate QR Code if showQrCode toggle is ON
  useEffect(() => {
    if (menu.showQrCode !== true) {
      setBottomQrUrl('');
      return;
    }
    const cleanCode = shortCode.replace(/^preview-/, '') || menu.shortCode || 'menu';
    const targetUrl = buildShortMenuLink(cleanCode, menu.customDomain);
    let active = true;
    generateQrWithLogoDataUrl(targetUrl, menu.logo, 320)
      .then((url) => {
        if (active) setBottomQrUrl(url);
      })
      .catch(() => {
        if (active) setBottomQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [menu.showQrCode, menu.logo, menu.customDomain, menu.shortCode, shortCode]);

  const theme = MENU_THEMES[selectedTheme] || MENU_THEMES['black-gold'];
  const restaurantName = isRtl
    ? menu.restaurantNameAr || menu.restaurantNameEn
    : menu.restaurantNameEn || menu.restaurantNameAr;

  if (menu.isActive === false) {
    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50 text-slate-900 ${
          isRtl ? 'font-ar' : 'font-en'
        }`}
      >
        <UtensilsCrossed className="w-12 h-12 text-slate-400 mb-4" />
        <h1 className="text-2xl font-extrabold mb-2">{labels.unavailableTitle}</h1>
        <p className="text-sm text-slate-600 max-w-sm">{labels.unavailableDesc}</p>
      </div>
    );
  }

  const handleChooseColor = (themeId: CustomerThemeId) => {
    if (!allowColorChoice) return;
    setSelectedTheme(themeId);
    saveCustomerTheme(shortCode, themeId);
    setColorMenuOpen(false);
  };

  const welcomePhrase = resolveWelcomePhrase(menu, effectiveLang);
  const address = isRtl
    ? menu.addressAr?.trim() || menu.addressEn?.trim() || ''
    : menu.addressEn?.trim() || menu.addressAr?.trim() || '';

  const openStatus = isRestaurantOpenNow(menu.openTime, menu.closeTime);

  const effectiveCategoryId =
    activeCategoryId === 'all' ||
    menu.categories.some((c) => c.id === activeCategoryId)
      ? activeCategoryId
      : 'all';

  const q = searchQuery.trim().toLowerCase();
  const visibleCategories = (
    effectiveCategoryId === 'all'
      ? menu.categories
      : menu.categories.filter((c) => c.id === effectiveCategoryId)
  )
    .map((cat) => ({
      ...cat,
      items: q
        ? cat.items.filter(
            (it) =>
              it.nameAr.toLowerCase().includes(q) ||
              it.nameEn.toLowerCase().includes(q) ||
              (it.descAr || '').toLowerCase().includes(q) ||
              (it.descEn || '').toLowerCase().includes(q)
          )
        : cat.items,
    }))
    .filter((cat) => !q || cat.items.length > 0);

  const whatsappTargetPhone = (menu.whatsappPhone || '').trim() || menu.phone;
  const telHref = buildTelHref(menu.phone);
  const whatsappOrderHref = buildWhatsAppHref(
    whatsappTargetPhone,
    restaurantName,
    effectiveLang
  );

  const galleryPhotos = (menu.galleryPhotos || []).filter((p) => !!p.image);
  const branches = (menu.branches || []).filter(
    (b) =>
      b.nameAr.trim() ||
      b.nameEn.trim() ||
      b.addressAr.trim() ||
      b.addressEn.trim()
  );

  const extraCallNumbers = [menu.phone2, menu.phone3, menu.phone4]
    .map((p) => (p || '').trim())
    .filter(Boolean);

  const handleCopyAddress = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // Ignore
    }
  };

  const scrollGallery = (dir: 'prev' | 'next') => {
    const el = galleryScrollRef.current;
    if (!el) return;
    const step = 280;
    const delta = dir === 'next' ? (isRtl ? -step : step) : isRtl ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const showLangToggle = langMode === 'both';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isRtl ? 'font-ar' : 'font-en'
      }`}
      style={{
        backgroundColor: theme.canvasBg,
        color: theme.textPrimary,
      }}
    >
      {/* Hero Header: Logo (Original Background Kept), Welcome Phrase, Restaurant Name, Address, Optional Language/Color */}
      <header
        className="px-5 sm:px-6 pt-8 pb-8 text-center flex flex-col items-center border-b"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.borderColor,
          backgroundImage: `radial-gradient(circle at 50% 0%, ${theme.heroPatternColor}, transparent 70%)`,
        }}
      >
        {/* 1. Logo (Original background/shape/colors kept untouched) */}
        <div
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 shadow-lg mb-4 flex items-center justify-center"
          style={{
            borderColor: theme.accentBorder,
            backgroundColor: menu.logo ? 'transparent' : theme.surfaceElevated,
          }}
        >
          {menu.logo ? (
            <img
              src={menu.logo}
              alt={restaurantName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          ) : (
            <UtensilsCrossed
              className="w-10 h-10"
              style={{ color: theme.accentBg }}
            />
          )}
        </div>

        {/* 2. Welcome Phrase directly under Logo & above Restaurant Name */}
        {welcomePhrase && (
          <p
            className="animate-welcome-fade mb-2.5 text-sm sm:text-base italic font-semibold tracking-wide max-w-md text-center"
            style={{ color: '#D4AF37' }}
          >
            ⭐ {welcomePhrase} ⭐
          </p>
        )}

        {/* 3. Restaurant Name */}
        <h1
          className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance max-w-xl"
          style={{ color: theme.textPrimary }}
        >
          {restaurantName}
        </h1>

        {/* 4. Address (small font, only if filled) */}
        {address && (
          <a
            href={buildGoogleMapsHref(address)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm hover:underline"
            style={{ color: theme.textSecondary }}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accentBg }} />
            <span>{address}</span>
          </a>
        )}

        {/* 5. Optional Language Switch + Optional Color Choice Button */}
        {(showLangToggle || allowColorChoice) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {showLangToggle && (
              <LanguageSwitch
                lang={effectiveLang}
                onChange={onChangeLang}
                variant="themed"
                themedBg={theme.surfaceElevated}
                themedActiveBg={theme.accentBg}
                themedActiveText={theme.accentText}
                themedInactiveText={theme.textSecondary}
                themedBorder={theme.borderColor}
              />
            )}

            {allowColorChoice && (
              <div className="relative" ref={colorDropdownRef}>
                <button
                  type="button"
                  onClick={() => setColorMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.borderColor,
                    color: theme.textPrimary,
                  }}
                >
                  <Palette
                    className="w-4 h-4 shrink-0"
                    style={{ color: theme.accentBg }}
                  />
                  <span>{labels.chooseColor}</span>
                </button>

                {colorMenuOpen && (
                  <div
                    className={`absolute top-full mt-2 ${
                      isRtl ? 'left-0' : 'right-0'
                    } w-52 rounded-2xl border shadow-2xl p-2 z-40 space-y-1`}
                    style={{
                      backgroundColor: theme.surfaceBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    {CUSTOMER_THEME_IDS.map((cid) => {
                      const cTheme = MENU_THEMES[cid];
                      const active = selectedTheme === cid;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => handleChooseColor(cid)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                          style={{
                            backgroundColor: active ? theme.accentSoftBg : 'transparent',
                            color: theme.textPrimary,
                          }}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-black/20 shrink-0 flex items-center justify-center"
                            style={{ backgroundColor: cTheme.swatchPrimary }}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: cTheme.swatchSecondary }}
                            />
                          </span>
                          <span className="truncate">
                            {isRtl ? cTheme.labelAr : cTheme.labelEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Service Info Strip */}
        {(openStatus !== null ||
          menu.hasDelivery ||
          menu.hasTakeaway ||
          menu.hasDineIn ||
          (menu.minOrder && menu.minOrder > 0) ||
          (menu.deliveryFee && menu.deliveryFee > 0)) && (
          <div
            className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold"
            style={{ color: theme.textSecondary }}
          >
            {openStatus !== null && (
              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  openStatus ? 'text-emerald-500' : 'text-red-500'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{openStatus ? labels.openNow : labels.closedNow}</span>
              </span>
            )}
            {menu.hasDelivery && (
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accentBg }} />
                <span>{labels.delivery}</span>
              </span>
            )}
            {menu.hasTakeaway && (
              <span className="inline-flex items-center gap-1">
                <ShoppingBag
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.accentBg }}
                />
                <span>{labels.takeaway}</span>
              </span>
            )}
            {menu.hasDineIn && (
              <span className="inline-flex items-center gap-1">
                <Utensils
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.accentBg }}
                />
                <span>{labels.dineIn}</span>
              </span>
            )}
            {menu.minOrder !== undefined && menu.minOrder > 0 && (
              <span className="tabular-nums">
                {labels.minOrder}: {menu.minOrder} {labels.currency}
              </span>
            )}
            {menu.deliveryFee !== undefined && menu.deliveryFee > 0 && (
              <span className="tabular-nums">
                {labels.deliveryFee}: {menu.deliveryFee} {labels.currency}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            categoriesAnchorRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: theme.accentBg,
            color: theme.accentText,
          }}
        >
          <span>{labels.viewMenu}</span>
          <ArrowDown className="w-4 h-4 shrink-0" />
        </button>
      </header>

      {/* Search Bar & Categories Tabs */}
      <div
        ref={categoriesAnchorRef}
        className="px-4 sm:px-6 py-4 border-b space-y-3"
        style={{
          backgroundColor: theme.canvasBg,
          borderColor: theme.borderColor,
        }}
      >
        <div className="max-w-4xl mx-auto relative">
          <Search
            className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 ${
              isRtl ? 'right-3.5' : 'left-3.5'
            }`}
            style={{ color: theme.textSecondary }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className={`w-full h-10 rounded-xl border text-sm focus:outline-none ${
              isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.borderColor,
              color: theme.textPrimary,
            }}
          />
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto custom-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <button
              type="button"
              onClick={() => setActiveCategoryId('all')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor:
                  effectiveCategoryId === 'all'
                    ? theme.tabActiveBg
                    : theme.tabInactiveBg,
                color:
                  effectiveCategoryId === 'all'
                    ? theme.tabActiveText
                    : theme.tabInactiveText,
              }}
            >
              {labels.all}
            </button>

            {menu.categories.map((cat) => {
              const isActive = effectiveCategoryId === cat.id;
              const label = isRtl ? cat.nameAr || cat.nameEn : cat.nameEn || cat.nameAr;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: isActive ? theme.tabActiveBg : theme.tabInactiveBg,
                    color: isActive ? theme.tabActiveText : theme.tabInactiveText,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Categories & Dishes */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
        {visibleCategories.map((cat) => {
          const catName = isRtl ? cat.nameAr || cat.nameEn : cat.nameEn || cat.nameAr;
          return (
            <section key={cat.id} className="space-y-4">
              <div
                className="pb-2.5 border-b"
                style={{ borderColor: theme.borderColor }}
              >
                <h2
                  className="text-xl sm:text-2xl font-extrabold"
                  style={{ color: theme.accentBg }}
                >
                  {catName}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {cat.items.map((item) => {
                  const name = isRtl
                    ? item.nameAr || item.nameEn
                    : item.nameEn || item.nameAr;
                  const desc = ((isRtl ? item.descAr : item.descEn) || '').trim();
                  const soldOut = item.isAvailable === false;

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border overflow-hidden flex flex-col transition-opacity ${
                        soldOut ? 'opacity-65 grayscale' : ''
                      }`}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <div
                        className="relative aspect-square w-full overflow-hidden"
                        style={{ backgroundColor: theme.surfaceElevated }}
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <UtensilsCrossed
                              className="w-10 h-10 opacity-40"
                              style={{ color: theme.accentBg }}
                            />
                          </div>
                        )}

                        {item.isBestSeller && !soldOut && (
                          <div
                            className={`absolute top-3 ${
                              isRtl ? 'right-3' : 'left-3'
                            } inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold shadow-md`}
                            style={{
                              backgroundColor: theme.badgeGoldBg,
                              color: theme.badgeGoldText,
                            }}
                          >
                            <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                            <span>{labels.bestSeller}</span>
                          </div>
                        )}

                        {soldOut && (
                          <div
                            className={`absolute top-3 ${
                              isRtl ? 'right-3' : 'left-3'
                            } px-3 py-1.5 rounded-lg text-xs font-extrabold bg-slate-800 text-white shadow-md`}
                          >
                            {labels.soldOut}
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3
                            className="text-lg sm:text-xl font-extrabold leading-snug"
                            style={{ color: theme.textPrimary }}
                          >
                            {name}
                          </h3>
                          {desc && (
                            <p
                              className="mt-1.5 text-xs sm:text-sm leading-relaxed"
                              style={{ color: theme.textSecondary }}
                            >
                              {desc}
                            </p>
                          )}
                        </div>

                        <div
                          className="pt-3 border-t flex items-center justify-between"
                          style={{ borderColor: theme.borderColor }}
                        >
                          <span
                            className="text-xl sm:text-2xl font-extrabold tabular-nums"
                            style={{ color: soldOut ? theme.textSecondary : theme.accentBg }}
                          >
                            {item.price} {labels.currency}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Photo Gallery (hidden if empty) */}
        {galleryPhotos.length > 0 && (
          <section className="space-y-4 pt-2">
            <div
              className="flex items-center justify-between gap-2 pb-2 border-b"
              style={{ borderColor: theme.borderColor }}
            >
              <h2
                className="text-xl sm:text-2xl font-extrabold"
                style={{ color: theme.accentBg }}
              >
                {labels.galleryTitle}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollGallery('prev')}
                  className="p-2 rounded-lg border cursor-pointer"
                  style={{
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceBg,
                    color: theme.textPrimary,
                  }}
                >
                  {isRtl ? (
                    <ChevronRight className="w-4 h-4" />
                  ) : (
                    <ChevronLeft className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => scrollGallery('next')}
                  className="p-2 rounded-lg border cursor-pointer"
                  style={{
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceBg,
                    color: theme.textPrimary,
                  }}
                >
                  {isRtl ? (
                    <ChevronLeft className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div
              ref={galleryScrollRef}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 custom-scrollbar"
            >
              {galleryPhotos.map((photo) => (
                <figure
                  key={photo.slot}
                  className="w-64 sm:w-72 shrink-0 snap-start rounded-2xl border overflow-hidden"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    borderColor: theme.borderColor,
                  }}
                >
                  <img
                    src={photo.image}
                    alt={photo.caption || restaurantName}
                    loading="lazy"
                    className="w-full aspect-square object-cover"
                  />
                  {photo.caption && (
                    <figcaption
                      className="p-3 text-xs font-semibold"
                      style={{ color: theme.textSecondary }}
                    >
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* FEATURE 3: Branches Section at Bottom (hidden if 0, "Our Location" if 1, "Branches" if 2+) */}
        {branches.length > 0 && (
          <section className="space-y-4 pt-2">
            <div className="pb-2 border-b" style={{ borderColor: theme.borderColor }}>
              <h2
                className="text-xl sm:text-2xl font-extrabold"
                style={{ color: theme.accentBg }}
              >
                {branches.length === 1 ? labels.ourLocationTitle : labels.branchesTitle}
              </h2>
            </div>

            <div
              className={`grid gap-4 ${
                branches.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {branches.map((branch) => {
                const bName = isRtl
                  ? branch.nameAr || branch.nameEn
                  : branch.nameEn || branch.nameAr;
                const bAddr = isRtl
                  ? branch.addressAr || branch.addressEn
                  : branch.addressEn || branch.addressAr;
                const bPhone = (branch.phone || '').trim();
                const bWhatsapp = (branch.whatsapp || '').trim();
                const bHours = (branch.workingHours || '').trim();

                return (
                  <div
                    key={branch.id}
                    className="rounded-2xl border p-5 space-y-3"
                    style={{
                      backgroundColor: theme.surfaceBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    {bName && (
                      <h3
                        className="text-lg font-extrabold"
                        style={{ color: theme.textPrimary }}
                      >
                        {bName}
                      </h3>
                    )}

                    {bAddr && (
                      <a
                        href={buildGoogleMapsHref(bAddr)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2 text-sm font-semibold hover:underline"
                        style={{ color: theme.textSecondary }}
                      >
                        <MapPin
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: theme.accentBg }}
                        />
                        <span>{bAddr}</span>
                      </a>
                    )}

                    {bHours && (
                      <div
                        className="flex items-center gap-2 text-xs font-semibold"
                        style={{ color: theme.textSecondary }}
                      >
                        <Clock
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: theme.accentBg }}
                        />
                        <span>{bHours}</span>
                      </div>
                    )}

                    {(bPhone || bWhatsapp) && (
                      <div className="pt-2 flex flex-wrap gap-2">
                        {bPhone && (
                          <a
                            href={buildTelHref(bPhone)}
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold tabular-nums"
                            style={{
                              borderColor: theme.borderColor,
                              backgroundColor: theme.surfaceElevated,
                              color: theme.textPrimary,
                            }}
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>
                              {labels.branchCall}: {bPhone}
                            </span>
                          </a>
                        )}

                        {bWhatsapp && (
                          <a
                            href={buildWhatsAppHref(
                              bWhatsapp,
                              bName || restaurantName,
                              effectiveLang
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold tabular-nums"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{labels.branchWhatsapp}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Contact Us Section */}
        {(address || menu.phone || menu.whatsappPhone || extraCallNumbers.length > 0) && (
          <section
            className="rounded-2xl border p-5 space-y-4"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.borderColor,
            }}
          >
            <h2
              className="text-lg font-extrabold"
              style={{ color: theme.accentBg }}
            >
              {labels.contactTitle}
            </h2>

            {address && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b"
                style={{ borderColor: theme.borderColor }}
              >
                <a
                  href={buildGoogleMapsHref(address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                  style={{ color: theme.textPrimary }}
                >
                  <MapPin
                    className="w-4 h-4 shrink-0"
                    style={{ color: theme.accentBg }}
                  />
                  <span>{address}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={{
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                  }}
                >
                  {copiedAddr ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{labels.addressCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{labels.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              {menu.phone && (
                <a
                  href={buildTelHref(menu.phone)}
                  dir="ltr"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold tabular-nums"
                  style={{
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                  }}
                >
                  <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{menu.phone}</span>
                </a>
              )}

              {(menu.whatsappPhone || '').trim() && (
                <a
                  href={buildWhatsAppHref(
                    menu.whatsappPhone!,
                    restaurantName,
                    effectiveLang
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold tabular-nums"
                  style={{
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                  }}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {labels.whatsappDirect}: {menu.whatsappPhone}
                  </span>
                </a>
              )}

              {extraCallNumbers.map((num, idx) => (
                <a
                  key={`${num}-${idx}`}
                  href={buildTelHref(num)}
                  dir="ltr"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold tabular-nums"
                  style={{
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                  }}
                >
                  <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{num}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* FEATURE 5: Small Optional QR Code at Bottom (ONLY shown if menu.showQrCode === true) */}
        {menu.showQrCode === true && bottomQrUrl && (
          <section className="flex flex-col items-center justify-center py-2">
            <div
              className="rounded-2xl border p-4 flex flex-col items-center text-center max-w-[220px]"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.borderColor,
              }}
            >
              <div className="bg-white p-2 rounded-xl mb-2.5">
                <img
                  src={bottomQrUrl}
                  alt={`QR ${restaurantName}`}
                  className="w-28 h-28 block"
                />
              </div>
              <p
                className="text-sm font-extrabold"
                style={{ color: theme.textPrimary }}
              >
                {restaurantName}
              </p>
              <p
                className="mt-1 text-[11px] font-semibold"
                style={{ color: theme.accentBg }}
              >
                {labels.scanToShare}
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Bottom 2 Green Buttons ONLY: Call Now & Order Now */}
      <footer
        className="px-4 sm:px-6 py-6 border-t"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.borderColor,
        }}
      >
        <div className="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={telHref}
            onClick={(e) => {
              if (!menu.phone.trim()) e.preventDefault();
            }}
            className="w-full py-4 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-base flex items-center justify-center gap-2.5 shadow-md transition-colors whitespace-nowrap"
          >
            <Phone className="w-5 h-5 shrink-0" />
            <span>{labels.callNow}</span>
          </a>

          <a
            href={whatsappOrderHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!whatsappTargetPhone.trim()) e.preventDefault();
            }}
            className="w-full py-4 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-base flex items-center justify-center gap-2.5 shadow-md transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span>{labels.orderNow}</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
