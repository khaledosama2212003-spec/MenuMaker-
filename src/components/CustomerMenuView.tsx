import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Palette,
  Phone,
  Search,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CustomerThemeId,
  Language,
  MenuData,
  TemplateSectionId,
  TemplateSettings,
  ThemeId,
} from '../types/menu';
import { CUSTOMER_THEME_IDS, MENU_THEMES } from '../utils/themes';
import { resolveMenuAppearance } from '../utils/themeLibrary';
import { optimizeCloudinaryUrl } from '../utils/cloudinary';
import {
  buildGoogleMapsDirectionsHref,
  buildGoogleMapsHref,
  buildSocialWhatsAppUrl,
  buildTelHref,
  buildWhatsAppHref,
  extractGoogleMapsEmbedSrc,
  isRestaurantOpenNow,
  normalizeExternalUrl,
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
  customSettingsOverride?: TemplateSettings;
}

const CUSTOMER_LABELS = {
  ar: {
    chooseColor: 'اختار اللون',
    all: 'الكل',
    viewMenu: 'شوف المنيو',
    bestSeller: 'الأكثر مبيعا',
    bestSellersSection: 'الأكثر مبيعا',
    offersSection: 'العروض والخصومات',
    offerBadge: 'عرض خاص',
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
    ourBranchesTitle: 'فروعنا',
    selectBranchPrompt: 'اختر الفرع لعرض الموقع على الخريطة:',
    getDirections: 'الاتجاهات (خرائط جوجل)',
    rateOnGoogle: 'قيّمنا على جوجل',
    reviewsTitle: 'تقييمات عملائنا على جوجل',
    branchCall: 'اتصال',
    branchWhatsapp: 'واتساب',
    copyAddress: 'نسخ العنوان',
    addressCopied: 'تم النسخ',
    whatsappDirect: 'واتساب',
    scanToShare: 'امسح عشان تشارك المنيو',
    followUsTitle: 'تابعنا وتواصل معنا',
    unavailableTitle: 'المنيو ده مش متاح',
    unavailableDesc: 'يرجى التواصل مع المطعم مباشرة.',
  },
  en: {
    chooseColor: 'Choose Color',
    all: 'All',
    viewMenu: 'View Menu',
    bestSeller: 'Best Seller',
    bestSellersSection: 'Best Sellers',
    offersSection: 'Special Offers',
    offerBadge: 'Offer',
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
    ourBranchesTitle: 'Our Branches',
    selectBranchPrompt: 'Select branch to view on map:',
    getDirections: 'Get Directions',
    rateOnGoogle: 'Rate us on Google',
    reviewsTitle: 'Google Reviews',
    branchCall: 'Call',
    branchWhatsapp: 'WhatsApp',
    copyAddress: 'Copy Address',
    addressCopied: 'Copied',
    whatsappDirect: 'WhatsApp',
    scanToShare: 'Scan to share menu',
    followUsTitle: 'Follow & Contact Us',
    unavailableTitle: 'This menu is not available',
    unavailableDesc: 'Please contact the restaurant directly.',
  },
} as const;

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className || 'w-4 h-4'}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
    </svg>
  );
}

export function CustomerMenuView({
  menu,
  lang,
  onChangeLang,
  shortCode,
  customSettingsOverride,
}: CustomerMenuViewProps) {
  const langMode = menu.menuLanguageMode || 'both';
  const effectiveLang: Language =
    langMode === 'ar' ? 'ar' : langMode === 'en' ? 'en' : lang;
  const isRtl = effectiveLang === 'ar';
  const labels = CUSTOMER_LABELS[effectiveLang];

  const allowColorChoice = menu.allowCustomerColorChoice === true;

  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(() => {
    if (allowColorChoice) {
      const saved = loadCustomerTheme(shortCode);
      if (saved && MENU_THEMES[saved]) return saved;
    }
    return menu.theme;
  });
  const [customerOverrodeTheme, setCustomerOverrodeTheme] = useState(false);

  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [selectedBranchIdx, setSelectedBranchIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [bottomQrUrl, setBottomQrUrl] = useState<string>('');

  const colorDropdownRef = useRef<HTMLDivElement>(null);
  const categoriesAnchorRef = useRef<HTMLDivElement>(null);
  const galleryScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!allowColorChoice) {
      setSelectedTheme(menu.theme);
      setCustomerOverrodeTheme(false);
      setColorMenuOpen(false);
      return;
    }
    const saved = loadCustomerTheme(shortCode);
    if (saved && MENU_THEMES[saved]) {
      setSelectedTheme(saved);
      setCustomerOverrodeTheme(true);
    } else {
      setSelectedTheme(menu.theme);
      setCustomerOverrodeTheme(false);
    }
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

  const theme = resolveMenuAppearance(
    menu,
    selectedTheme,
    customSettingsOverride,
    customerOverrodeTheme && allowColorChoice
  );

  const headingFont = isRtl ? theme.arHeadingFont : theme.enHeadingFont;
  const bodyFont = isRtl ? theme.arBodyFont : theme.enBodyFont;

  const restaurantName = isRtl
    ? menu.restaurantNameAr || menu.restaurantNameEn
    : menu.restaurantNameEn || menu.restaurantNameAr;

  if (menu.isActive === false) {
    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50 text-slate-900"
        style={{ fontFamily: bodyFont }}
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
    setCustomerOverrodeTheme(true);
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

  const allItems = menu.categories.flatMap((c) => c.items);
  const bestSellerItems = allItems.filter(
    (it) => it.isBestSeller && it.isAvailable !== false
  );
  const offerItems = allItems.filter(
    (it) =>
      (it.isOffer || (it.oldPrice && it.oldPrice > it.price)) &&
      it.isAvailable !== false
  );

  // Social & Contact links
  const sl = menu.socialLinks || {};
  const effectivePhone = (sl.phone || menu.phone || '').trim();
  const effectiveWaNum = (sl.whatsappNumber || menu.whatsappPhone || effectivePhone).trim();
  const directWhatsappUrl =
    sl.whatsappLink?.trim()
      ? normalizeExternalUrl(sl.whatsappLink)
      : effectiveWaNum
      ? buildSocialWhatsAppUrl(effectiveWaNum)
      : '';
  const whatsappOrderHref =
    buildWhatsAppHref(effectiveWaNum, restaurantName, effectiveLang) !== '#'
      ? buildWhatsAppHref(effectiveWaNum, restaurantName, effectiveLang)
      : directWhatsappUrl || '#';
  const telHref = buildTelHref(effectivePhone);

  const showPhoneIcon = sl.showPhone !== false && Boolean(effectivePhone);
  const showWaIcon =
    sl.showWhatsapp !== false && Boolean(directWhatsappUrl || effectiveWaNum);
  const showIgIcon =
    sl.showInstagram !== false && Boolean(sl.instagramLink?.trim());
  const showTiktokIcon =
    sl.showTiktok !== false && Boolean(sl.tiktokLink?.trim());
  const showFbIcon =
    sl.showFacebook !== false && Boolean(sl.facebookLink?.trim());

  const igHref = normalizeExternalUrl(sl.instagramLink);
  const tiktokHref = normalizeExternalUrl(sl.tiktokLink);
  const fbHref = normalizeExternalUrl(sl.facebookLink);

  const galleryPhotos = (menu.galleryPhotos || []).filter((p) => !!p.image);
  const branches = (menu.branches || []).filter(
    (b) =>
      b.nameAr.trim() ||
      b.nameEn.trim() ||
      b.addressAr.trim() ||
      b.addressEn.trim() ||
      (b.googleMapsUrl || '').trim() ||
      (b.googleMapsEmbedUrl || '').trim()
  );

  const safeBranchIdx = Math.min(
    selectedBranchIdx,
    Math.max(0, branches.length - 1)
  );
  const activeBranch = branches[safeBranchIdx];
  const branchesWithReviews = branches.filter((b) =>
    Boolean((b.googleReviewsUrl || '').trim())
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

  const cardContainerStyle: React.CSSProperties = {
    backgroundColor: theme.surfaceBg,
    borderColor: theme.borderColor,
    borderRadius: `${theme.cardRadiusPx}px`,
    boxShadow: theme.cardStyle === 'minimal' ? 'none' : theme.shadowCss,
  };

  const optimizedHeroBg = optimizeCloudinaryUrl(theme.heroBackgroundImage, 1400);
  const optimizedMenuBg = optimizeCloudinaryUrl(theme.menuBackgroundImage, 1600);
  const optimizedLogo = optimizeCloudinaryUrl(menu.logo, 360);

  const renderSection = (sectionId: TemplateSectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <header
            key="hero"
            className="relative px-5 sm:px-6 pt-9 pb-9 text-center flex flex-col items-center border-b overflow-hidden"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.borderColor,
              backgroundImage: optimizedHeroBg
                ? `linear-gradient(to bottom, rgba(0,0,0,0.58), rgba(0,0,0,0.78)), url("${optimizedHeroBg}")`
                : `radial-gradient(circle at 50% 0%, ${theme.accentBg}18, transparent 70%)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Logo */}
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 overflow-hidden border-2 shadow-lg mb-4 flex items-center justify-center relative z-10"
              style={{
                borderRadius: `${Math.min(24, Math.max(8, theme.cardRadiusPx))}px`,
                borderColor: theme.accentBg,
                backgroundColor: menu.logo ? 'transparent' : theme.surfaceElevated,
              }}
            >
              {optimizedLogo ? (
                <img
                  src={optimizedLogo}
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

            {/* Welcome Phrase */}
            {welcomePhrase && (
              <p
                className="animate-welcome-fade mb-2.5 text-sm sm:text-base italic font-semibold tracking-wide max-w-md text-center relative z-10"
                style={{ color: '#D4AF37' }}
              >
                ⭐ {welcomePhrase} ⭐
              </p>
            )}

            {/* Restaurant Name */}
            <h1
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance max-w-xl relative z-10"
              style={{
                fontFamily: headingFont,
                color: optimizedHeroBg ? '#FFFFFF' : theme.textPrimary,
              }}
            >
              {restaurantName}
            </h1>

            {/* Main Address */}
            {address && (
              <a
                href={buildGoogleMapsHref(address)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm hover:underline relative z-10"
                style={{
                  color: optimizedHeroBg
                    ? 'rgba(255,255,255,0.88)'
                    : theme.textSecondary,
                }}
              >
                <MapPin
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.accentBg }}
                />
                <span>{address}</span>
              </a>
            )}

            {/* Optional Language Switch & Color Choice */}
            {(showLangToggle || allowColorChoice) && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 relative z-10">
                {showLangToggle && (
                  <LanguageSwitch
                    lang={effectiveLang}
                    onChange={onChangeLang}
                    variant="themed"
                    themedBg={theme.surfaceElevated}
                    themedActiveBg={theme.accentBg}
                    themedActiveText={theme.accentText}
                    themedInactiveText={
                      optimizedHeroBg ? '#FFFFFF' : theme.textSecondary
                    }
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
                        backgroundColor: theme.surfaceBg,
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
                                backgroundColor: active
                                  ? `${theme.accentBg}22`
                                  : 'transparent',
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
                className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold relative z-10"
                style={{
                  color: optimizedHeroBg
                    ? 'rgba(255,255,255,0.88)'
                    : theme.textSecondary,
                }}
              >
                {openStatus !== null && (
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      openStatus ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{openStatus ? labels.openNow : labels.closedNow}</span>
                  </span>
                )}
                {menu.hasDelivery && (
                  <span className="inline-flex items-center gap-1">
                    <Truck
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: theme.accentBg }}
                    />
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
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 font-bold text-sm shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap relative z-10"
              style={{
                borderRadius: `${Math.min(18, Math.max(4, theme.cardRadiusPx))}px`,
                backgroundColor: theme.buttonBg,
                color: theme.buttonText,
              }}
            >
              <span>{labels.viewMenu}</span>
              <ArrowDown className="w-4 h-4 shrink-0" />
            </button>
          </header>
        );

      case 'bestSellers':
        if (bestSellerItems.length === 0) return null;
        return (
          <section key="bestSellers" className="w-full max-w-4xl mx-auto px-4 sm:px-6">
            <div
              className="pb-2.5 border-b mb-4 flex items-center gap-2"
              style={{ borderColor: theme.borderColor }}
            >
              <Star
                className="w-5 h-5 fill-current shrink-0"
                style={{ color: theme.accentBg }}
              />
              <h2
                className="text-xl sm:text-2xl font-extrabold"
                style={{ fontFamily: headingFont, color: theme.accentBg }}
              >
                {labels.bestSellersSection}
              </h2>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar snap-x">
              {bestSellerItems.map((item) => {
                const name = isRtl
                  ? item.nameAr || item.nameEn
                  : item.nameEn || item.nameAr;
                const imgUrl = optimizeCloudinaryUrl(item.image, 560);
                return (
                  <div
                    key={`bs-${item.id}`}
                    className="w-56 shrink-0 snap-start border overflow-hidden flex flex-col"
                    style={cardContainerStyle}
                  >
                    <div
                      className="aspect-square w-full overflow-hidden relative"
                      style={{ backgroundColor: theme.surfaceElevated }}
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <UtensilsCrossed
                            className="w-8 h-8 opacity-40"
                            style={{ color: theme.accentBg }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <h3
                        className="text-sm font-extrabold truncate"
                        style={{ fontFamily: headingFont, color: theme.textPrimary }}
                      >
                        {name}
                      </h3>
                      <p
                        className="text-base font-extrabold tabular-nums"
                        style={{ color: theme.accentBg }}
                      >
                        {item.price} {labels.currency}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'offers':
        if (offerItems.length === 0) return null;
        return (
          <section key="offers" className="w-full max-w-4xl mx-auto px-4 sm:px-6">
            <div
              className="pb-2.5 border-b mb-4 flex items-center gap-2"
              style={{ borderColor: theme.borderColor }}
            >
              <Tag className="w-5 h-5 shrink-0" style={{ color: theme.accentBg }} />
              <h2
                className="text-xl sm:text-2xl font-extrabold"
                style={{ fontFamily: headingFont, color: theme.accentBg }}
              >
                {labels.offersSection}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {offerItems.map((item) => {
                const name = isRtl
                  ? item.nameAr || item.nameEn
                  : item.nameEn || item.nameAr;
                const desc = ((isRtl ? item.descAr : item.descEn) || '').trim();
                const imgUrl = optimizeCloudinaryUrl(item.image, 600);
                return (
                  <div
                    key={`offer-${item.id}`}
                    className="border overflow-hidden flex items-center gap-3.5 p-3"
                    style={cardContainerStyle}
                  >
                    <div
                      className="w-24 h-24 rounded-xl overflow-hidden shrink-0"
                      style={{ backgroundColor: theme.surfaceElevated }}
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Tag
                            className="w-7 h-7 opacity-50"
                            style={{ color: theme.accentBg }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <span
                        className="text-[11px] font-extrabold uppercase tracking-wide"
                        style={{ color: theme.accentBg }}
                      >
                        {labels.offerBadge}
                      </span>
                      <h3
                        className="text-base font-extrabold truncate"
                        style={{ fontFamily: headingFont, color: theme.textPrimary }}
                      >
                        {name}
                      </h3>
                      {desc && (
                        <p
                          className="text-xs line-clamp-2"
                          style={{ color: theme.textSecondary }}
                        >
                          {desc}
                        </p>
                      )}
                      <div className="flex items-baseline gap-2 pt-0.5 tabular-nums">
                        <span
                          className="text-lg font-extrabold"
                          style={{ color: theme.accentBg }}
                        >
                          {item.price} {labels.currency}
                        </span>
                        {item.oldPrice && item.oldPrice > item.price && (
                          <span
                            className="text-xs line-through opacity-65"
                            style={{ color: theme.textSecondary }}
                          >
                            {item.oldPrice} {labels.currency}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'categories':
        return (
          <div key="categories" className="space-y-6">
            {/* Search Bar & Categories Tabs */}
            <div
              ref={categoriesAnchorRef}
              className="px-4 sm:px-6 py-4 border-y space-y-3"
              style={{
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
                    className="px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      borderRadius: `${Math.min(14, Math.max(4, theme.cardRadiusPx))}px`,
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
                    const label = isRtl
                      ? cat.nameAr || cat.nameEn
                      : cat.nameEn || cat.nameAr;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategoryId(cat.id)}
                        className="px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        style={{
                          borderRadius: `${Math.min(14, Math.max(4, theme.cardRadiusPx))}px`,
                          backgroundColor: isActive
                            ? theme.tabActiveBg
                            : theme.tabInactiveBg,
                          color: isActive
                            ? theme.tabActiveText
                            : theme.tabInactiveText,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category Dish Grids */}
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
              {visibleCategories.map((cat) => {
                const catName = isRtl
                  ? cat.nameAr || cat.nameEn
                  : cat.nameEn || cat.nameAr;
                return (
                  <section key={cat.id} className="space-y-4">
                    <div
                      className="pb-2.5 border-b"
                      style={{ borderColor: theme.borderColor }}
                    >
                      <h2
                        className="text-xl sm:text-2xl font-extrabold"
                        style={{ fontFamily: headingFont, color: theme.accentBg }}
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
                        const itemImgUrl = optimizeCloudinaryUrl(item.image, 760);

                        return (
                          <article
                            key={item.id}
                            className={`border overflow-hidden flex flex-col transition-opacity ${
                              soldOut ? 'opacity-65 grayscale' : ''
                            }`}
                            style={cardContainerStyle}
                          >
                            <div
                              className="relative aspect-square w-full overflow-hidden"
                              style={{ backgroundColor: theme.surfaceElevated }}
                            >
                              {itemImgUrl ? (
                                <img
                                  src={itemImgUrl}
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
                                  style={{
                                    fontFamily: headingFont,
                                    color: theme.textPrimary,
                                  }}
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
                                className="pt-3 border-t flex items-center justify-between gap-2"
                                style={{ borderColor: theme.borderColor }}
                              >
                                <div className="flex items-baseline gap-2 tabular-nums">
                                  <span
                                    className="text-xl sm:text-2xl font-extrabold"
                                    style={{
                                      color: soldOut
                                        ? theme.textSecondary
                                        : theme.accentBg,
                                    }}
                                  >
                                    {item.price} {labels.currency}
                                  </span>
                                  {item.oldPrice && item.oldPrice > item.price && (
                                    <span
                                      className="text-xs line-through opacity-65"
                                      style={{ color: theme.textSecondary }}
                                    >
                                      {item.oldPrice} {labels.currency}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              {/* Gallery Photos */}
              {galleryPhotos.length > 0 && (
                <section className="space-y-4 pt-2">
                  <div
                    className="flex items-center justify-between gap-2 pb-2 border-b"
                    style={{ borderColor: theme.borderColor }}
                  >
                    <h2
                      className="text-xl sm:text-2xl font-extrabold"
                      style={{ fontFamily: headingFont, color: theme.accentBg }}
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
                        className="w-64 sm:w-72 shrink-0 snap-start border overflow-hidden"
                        style={cardContainerStyle}
                      >
                        <img
                          src={optimizeCloudinaryUrl(photo.image, 640)}
                          alt={photo.caption || restaurantName}
                          loading="lazy"
                          referrerPolicy="no-referrer"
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
            </div>
          </div>
        );

      case 'branches':
        if (branches.length === 0) return null;
        return (
          <section key="branches" className="w-full max-w-4xl mx-auto px-4 sm:px-6 space-y-5">
            <div
              className="pb-2.5 border-b flex flex-wrap items-center justify-between gap-3"
              style={{ borderColor: theme.borderColor }}
            >
              <h2
                className="text-xl sm:text-2xl font-extrabold"
                style={{ fontFamily: headingFont, color: theme.accentBg }}
              >
                {branches.length === 1
                  ? labels.ourLocationTitle
                  : labels.ourBranchesTitle}
              </h2>

              {branches.length > 1 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: theme.textSecondary }}
                  >
                    {labels.selectBranchPrompt}
                  </span>
                  <select
                    value={safeBranchIdx}
                    onChange={(e) => setSelectedBranchIdx(Number(e.target.value))}
                    className="h-9 px-3 rounded-xl border text-xs font-bold cursor-pointer focus:outline-none"
                    style={{
                      backgroundColor: theme.surfaceBg,
                      borderColor: theme.borderColor,
                      color: theme.textPrimary,
                    }}
                  >
                    {branches.map((b, idx) => {
                      const bTitle = isRtl
                        ? b.nameAr || b.nameEn || `${labels.ourBranchesTitle} ${idx + 1}`
                        : b.nameEn || b.nameAr || `Branch ${idx + 1}`;
                      return (
                        <option key={b.id} value={idx}>
                          {bTitle}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
            </div>

            {/* Active Branch Featured Card + Embedded Google Map */}
            {activeBranch && (() => {
              const bName = isRtl
                ? activeBranch.nameAr || activeBranch.nameEn
                : activeBranch.nameEn || activeBranch.nameAr;
              const bAddr = isRtl
                ? activeBranch.addressAr || activeBranch.addressEn
                : activeBranch.addressEn || activeBranch.addressAr;
              const embedSrc = extractGoogleMapsEmbedSrc(
                activeBranch.googleMapsEmbedUrl,
                activeBranch.googleMapsUrl,
                bAddr || bName
              );
              const directionsHref = buildGoogleMapsDirectionsHref(
                activeBranch.googleMapsUrl,
                bAddr || bName
              );
              const reviewHref = normalizeExternalUrl(activeBranch.googleReviewsUrl);

              return (
                <div className="border overflow-hidden" style={cardContainerStyle}>
                  {embedSrc && (
                    <div className="w-full h-64 sm:h-72 bg-slate-200 border-b" style={{ borderColor: theme.borderColor }}>
                      <iframe
                        title={bName || 'Google Map'}
                        src={embedSrc}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    </div>
                  )}

                  <div className="p-5 space-y-3">
                    {bName && (
                      <h3
                        className="text-lg font-extrabold"
                        style={{ fontFamily: headingFont, color: theme.textPrimary }}
                      >
                        {bName}
                      </h3>
                    )}

                    {bAddr && (
                      <div
                        className="flex items-start gap-2 text-sm font-semibold"
                        style={{ color: theme.textSecondary }}
                      >
                        <MapPin
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: theme.accentBg }}
                        />
                        <span>{bAddr}</span>
                      </div>
                    )}

                    {activeBranch.workingHours && (
                      <div
                        className="flex items-center gap-2 text-xs font-semibold"
                        style={{ color: theme.textSecondary }}
                      >
                        <Clock
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: theme.accentBg }}
                        />
                        <span>{activeBranch.workingHours}</span>
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap gap-2">
                      <a
                        href={directionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap"
                        style={{
                          backgroundColor: theme.buttonBg,
                          color: theme.buttonText,
                        }}
                      >
                        <Navigation className="w-3.5 h-3.5 shrink-0" />
                        <span>{labels.getDirections}</span>
                      </a>

                      {activeBranch.phone && (
                        <a
                          href={buildTelHref(activeBranch.phone)}
                          dir="ltr"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold tabular-nums whitespace-nowrap"
                          style={{
                            borderColor: theme.borderColor,
                            backgroundColor: theme.surfaceElevated,
                            color: theme.textPrimary,
                          }}
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{activeBranch.phone}</span>
                        </a>
                      )}

                      {activeBranch.whatsapp && (
                        <a
                          href={buildWhatsAppHref(
                            activeBranch.whatsapp,
                            bName || restaurantName,
                            effectiveLang
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{labels.branchWhatsapp}</span>
                        </a>
                      )}

                      {reviewHref && (
                        <a
                          href={reviewHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-extrabold whitespace-nowrap"
                          style={{
                            borderColor: theme.accentBg,
                            color: theme.accentBg,
                          }}
                        >
                          <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                          <span>{labels.rateOnGoogle}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* All Branches Quick List when Multiple Branches Exist */}
            {branches.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {branches.map((branch, idx) => {
                  const bName = isRtl
                    ? branch.nameAr || branch.nameEn
                    : branch.nameEn || branch.nameAr;
                  const bAddr = isRtl
                    ? branch.addressAr || branch.addressEn
                    : branch.addressEn || branch.addressAr;
                  const active = idx === safeBranchIdx;
                  const dirUrl = buildGoogleMapsDirectionsHref(
                    branch.googleMapsUrl,
                    bAddr || bName
                  );
                  const revUrl = normalizeExternalUrl(branch.googleReviewsUrl);

                  return (
                    <div
                      key={branch.id}
                      onClick={() => setSelectedBranchIdx(idx)}
                      className="border p-4 space-y-2 cursor-pointer transition-all"
                      style={{
                        ...cardContainerStyle,
                        borderColor: active ? theme.accentBg : theme.borderColor,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          className="text-sm font-extrabold truncate"
                          style={{ fontFamily: headingFont, color: theme.textPrimary }}
                        >
                          {bName || `${labels.ourBranchesTitle} ${idx + 1}`}
                        </h4>
                      </div>
                      {bAddr && (
                        <p
                          className="text-xs line-clamp-2"
                          style={{ color: theme.textSecondary }}
                        >
                          {bAddr}
                        </p>
                      )}
                      <div
                        className="flex flex-wrap gap-2 pt-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <a
                          href={dirUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold hover:underline inline-flex items-center gap-1"
                          style={{ color: theme.accentBg }}
                        >
                          <Navigation className="w-3 h-3" />
                          <span>{labels.getDirections}</span>
                        </a>
                        {revUrl && (
                          <a
                            href={revUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold hover:underline inline-flex items-center gap-1 text-amber-500"
                          >
                            <Star className="w-3 h-3 fill-current" />
                            <span>{labels.rateOnGoogle}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );

      case 'reviews':
        if (branchesWithReviews.length === 0) return null;
        return (
          <section key="reviews" className="w-full max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
            <div className="pb-2 border-b" style={{ borderColor: theme.borderColor }}>
              <h2
                className="text-xl sm:text-2xl font-extrabold flex items-center gap-2"
                style={{ fontFamily: headingFont, color: theme.accentBg }}
              >
                <Star className="w-5 h-5 fill-current shrink-0" />
                <span>{labels.reviewsTitle}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {branchesWithReviews.map((b) => {
                const bName = isRtl
                  ? b.nameAr || b.nameEn || restaurantName
                  : b.nameEn || b.nameAr || restaurantName;
                const revUrl = normalizeExternalUrl(b.googleReviewsUrl);
                return (
                  <div
                    key={`rev-${b.id}`}
                    className="border p-4 flex items-center justify-between gap-3"
                    style={cardContainerStyle}
                  >
                    <div className="min-w-0">
                      <h3
                        className="text-sm font-extrabold truncate"
                        style={{ color: theme.textPrimary }}
                      >
                        {bName}
                      </h3>
                      <p
                        className="text-xs truncate"
                        style={{ color: theme.textSecondary }}
                      >
                        Google Maps
                      </p>
                    </div>
                    <a
                      href={revUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: theme.buttonBg,
                        color: theme.buttonText,
                      }}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{labels.rateOnGoogle}</span>
                    </a>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'footer':
        return (
          <div key="footer" className="space-y-6">
            {/* Contact Us + Social Links Card */}
            {(address ||
              effectivePhone ||
              effectiveWaNum ||
              extraCallNumbers.length > 0 ||
              showIgIcon ||
              showTiktokIcon ||
              showFbIcon) && (
              <section className="w-full max-w-4xl mx-auto px-4 sm:px-6">
                <div className="border p-5 space-y-4" style={cardContainerStyle}>
                  <h2
                    className="text-lg font-extrabold"
                    style={{ fontFamily: headingFont, color: theme.accentBg }}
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
                    {showPhoneIcon && (
                      <a
                        href={telHref}
                        dir="ltr"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold tabular-nums"
                        style={{
                          borderColor: theme.borderColor,
                          backgroundColor: theme.surfaceElevated,
                          color: theme.textPrimary,
                        }}
                      >
                        <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{effectivePhone}</span>
                      </a>
                    )}

                    {showWaIcon && directWhatsappUrl && (
                      <a
                        href={directWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-bold tabular-nums"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>
                          {labels.whatsappDirect}
                          {effectiveWaNum ? `: ${effectiveWaNum}` : ''}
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

                  {/* Enabled Social Media Links in Footer */}
                  {(showIgIcon || showTiktokIcon || showFbIcon) && (
                    <div
                      className="pt-3 border-t flex flex-wrap items-center gap-2.5"
                      style={{ borderColor: theme.borderColor }}
                    >
                      <span
                        className="text-xs font-bold me-1"
                        style={{ color: theme.textSecondary }}
                      >
                        {labels.followUsTitle}:
                      </span>

                      {showIgIcon && (
                        <a
                          href={igHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-transform hover:-translate-y-0.5"
                          style={{
                            borderColor: theme.borderColor,
                            backgroundColor: theme.surfaceElevated,
                            color: theme.textPrimary,
                          }}
                        >
                          <Instagram className="w-4 h-4 text-pink-500 shrink-0" />
                          <span>Instagram</span>
                        </a>
                      )}

                      {showTiktokIcon && (
                        <a
                          href={tiktokHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-transform hover:-translate-y-0.5"
                          style={{
                            borderColor: theme.borderColor,
                            backgroundColor: theme.surfaceElevated,
                            color: theme.textPrimary,
                          }}
                        >
                          <TikTokIcon className="w-4 h-4 shrink-0" />
                          <span>TikTok</span>
                        </a>
                      )}

                      {showFbIcon && (
                        <a
                          href={fbHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-transform hover:-translate-y-0.5"
                          style={{
                            borderColor: theme.borderColor,
                            backgroundColor: theme.surfaceElevated,
                            color: theme.textPrimary,
                          }}
                        >
                          <Facebook className="w-4 h-4 text-blue-500 shrink-0" />
                          <span>Facebook</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Optional QR Code at Bottom */}
            {menu.showQrCode === true && bottomQrUrl && (
              <section className="flex flex-col items-center justify-center py-2">
                <div
                  className="border p-4 flex flex-col items-center text-center max-w-[220px]"
                  style={cardContainerStyle}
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

            {/* Bottom Call Now & Order Now Buttons */}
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
                    if (!effectivePhone) e.preventDefault();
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
                    if (!effectiveWaNum && !directWhatsappUrl) e.preventDefault();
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

      default:
        return null;
    }
  };

  const hasFloatingSocials =
    showWaIcon || showIgIcon || showTiktokIcon || showFbIcon || showPhoneIcon;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col transition-colors duration-200 relative"
      style={{
        fontFamily: bodyFont,
        backgroundColor: theme.canvasBg,
        color: theme.textPrimary,
        backgroundImage: optimizedMenuBg
          ? `linear-gradient(to bottom, ${
              theme.isDark ? 'rgba(10,10,14,0.82)' : 'rgba(255,255,255,0.86)'
            }, ${
              theme.isDark ? 'rgba(10,10,14,0.92)' : 'rgba(255,255,255,0.94)'
            }), url("${optimizedMenuBg}")`
          : undefined,
        backgroundSize: optimizedMenuBg ? 'cover' : undefined,
        backgroundAttachment: optimizedMenuBg ? 'fixed' : undefined,
        backgroundPosition: optimizedMenuBg ? 'center' : undefined,
      }}
    >
      {/* Sections Rendered Dynamically in Admin Layout Order */}
      <div
        className={
          theme.layoutOrder[0] === 'hero'
            ? theme.sectionPaddingClass.replace(/^py-\S+/, 'pb-8')
            : theme.sectionPaddingClass
        }
      >
        {theme.layoutOrder.map((secId) => renderSection(secId))}
      </div>

      {/* Floating Social & Contact Action Buttons */}
      {hasFloatingSocials && (
        <div
          className={`fixed bottom-4 ${
            isRtl ? 'left-3.5' : 'right-3.5'
          } z-30 flex flex-col gap-2 no-print`}
        >
          {showWaIcon && directWhatsappUrl && (
            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-10 h-10 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
          )}
          {showIgIcon && (
            <a
              href={igHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <Instagram className="w-5 h-5" />
            </a>
          )}
          {showTiktokIcon && (
            <a
              href={tiktokHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="w-10 h-10 rounded-full bg-slate-900 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <TikTokIcon className="w-5 h-5" />
            </a>
          )}
          {showFbIcon && (
            <a
              href={fbHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-10 h-10 rounded-full bg-[#1877F2] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <Facebook className="w-5 h-5" />
            </a>
          )}
          {showPhoneIcon && (
            <a
              href={telHref}
              aria-label={labels.callNow}
              className="w-10 h-10 rounded-full bg-slate-800 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <Phone className="w-4 h-4" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
