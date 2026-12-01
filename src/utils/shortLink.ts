import { Language, MenuData, ThemeId, TrashedMenuItem } from '../types/menu';

const REGISTRY_STORAGE_KEY = 'menu_maker_registry_v1';
const CLIENTS_LIST_KEY = 'menu_maker_clients_v1';
const TRASH_LIST_KEY = 'menu_maker_trash_v1';
const DELETED_CODES_KEY = 'menu_maker_deleted_codes_v1';
const AUTOSAVE_DRAFT_PREFIX = 'menu_maker_autosave_';
const OWNER_AUTH_PASSWORD_KEY = 'menu_maker_owner_pw_v1';
const OWNER_SESSION_KEY = 'menu_maker_owner_unlocked_v1';
const CUSTOMER_THEME_PREFIX = 'menu_customer_theme_';
const SELLER_WHATSAPP_KEY = 'menu_maker_seller_wa_v1';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const FORBIDDEN_HOST_PATTERNS = [
  'google',
  'studio',
  'ai-studio',
  'aistudio',
  'appspot',
  'run.app',
  'localhost',
  '127.0.0.1',
];

export const DEFAULT_SHORT_DOMAIN = 'your-menu.com';
export const DEFAULT_OWNER_PASSWORD = 'admin';

export function generateShortCode(seed?: string): string {
  const slug = (seed || 'menu')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 14);
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return slug ? `${slug}-${rand}` : `m-${rand}`;
}

export function slugifyClientCode(nameEn: string, existingCodes: string[]): string {
  const base =
    nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 22) || 'client';
  if (!existingCodes.includes(base) && !isShortCodeDeleted(base)) return base;
  let n = 2;
  while (existingCodes.includes(`${base}-${n}`) || isShortCodeDeleted(`${base}-${n}`)) {
    n++;
  }
  return `${base}-${n}`;
}

export function isCleanDeployedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (!lower) return false;
  return !FORBIDDEN_HOST_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function sanitizeDomainInput(raw?: string): string {
  if (!raw) return '';
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  if (FORBIDDEN_HOST_PATTERNS.some((p) => lower.includes(p))) {
    return DEFAULT_SHORT_DOMAIN;
  }
  return cleaned;
}

export function resolveShortDomain(customDomain?: string): string {
  const cleanedCustom = sanitizeDomainInput(customDomain);
  if (cleanedCustom) return cleanedCustom;

  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (isCleanDeployedHost(host)) {
      const basePath = window.location.pathname
        .replace(/\/m\/[a-zA-Z0-9_-]+\/?$/, '')
        .replace(/\/admin\/?$/, '')
        .replace(/\/index\.html$/, '')
        .replace(/\/+$/, '');
      return `${host}${basePath}`;
    }
  }
  return DEFAULT_SHORT_DOMAIN;
}

/**
 * Hash Routing (#/m/code) so GitHub Pages and Netlify never return 404 Not Found.
 */
export function buildShortMenuLink(shortCode: string, customDomain?: string): string {
  const domain = resolveShortDomain(customDomain);
  return `https://${domain}/#/m/${encodeURIComponent(shortCode)}`;
}

export function buildLocalTestMenuLink(shortCode: string): string {
  if (typeof window === 'undefined') return `#/m/${shortCode}`;
  const basePath = window.location.pathname
    .replace(/\/m\/[a-zA-Z0-9_-]+\/?$/, '')
    .replace(/\/admin\/?$/, '')
    .replace(/\/index\.html$/, '')
    .replace(/\/+$/, '');
  return `${window.location.origin}${basePath}/#/m/${encodeURIComponent(shortCode)}`;
}

export function buildWhatsAppShareHref(
  shortLink: string,
  restaurantName: string,
  lang: Language
): string {
  const safeName = restaurantName.trim() || (lang === 'ar' ? 'مطعمنا' : 'Our Restaurant');
  const message =
    lang === 'ar'
      ? `تفضلوا بزيارة منيو ${safeName} الرقمي:\n${shortLink}`
      : `Check out ${safeName} digital menu:\n${shortLink}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

// Registry Operations
export function loadRegistryMap(): Record<string, MenuData> {
  try {
    const raw = localStorage.getItem(REGISTRY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, MenuData>) : {};
  } catch {
    return {};
  }
}

export function saveMenuToRegistry(shortCode: string, menu: MenuData): boolean {
  try {
    const registry = loadRegistryMap();
    registry[shortCode] = { ...menu, shortCode };
    localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(registry));
    return true;
  } catch {
    return false;
  }
}

export function removeMenuFromRegistry(shortCode: string): void {
  try {
    const registry = loadRegistryMap();
    if (shortCode in registry) {
      delete registry[shortCode];
      localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(registry));
    }
  } catch {
    // Ignore
  }
}

export function loadMenuFromRegistry(shortCode: string): MenuData | null {
  try {
    const registry = loadRegistryMap();
    return registry[shortCode] || null;
  } catch {
    return null;
  }
}

// Deleted Short Codes Tracking (so deleted links immediately stop working)
export function loadDeletedCodes(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_CODES_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function isShortCodeDeleted(shortCode: string): boolean {
  if (!shortCode) return false;
  return loadDeletedCodes().includes(shortCode);
}

export function markCodesDeleted(codes: string[]): void {
  try {
    const current = new Set(loadDeletedCodes());
    codes.filter(Boolean).forEach((c) => current.add(c));
    localStorage.setItem(DELETED_CODES_KEY, JSON.stringify(Array.from(current)));
  } catch {
    // Ignore
  }
}

export function unmarkCodeDeleted(code: string): void {
  try {
    const next = loadDeletedCodes().filter((c) => c !== code);
    localStorage.setItem(DELETED_CODES_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

// Purge menu data completely from live storage (registry, autosave, customer theme)
export function purgeLiveMenuData(menu: MenuData): void {
  const key = menu.id || menu.shortCode || '';
  if (menu.shortCode) {
    removeMenuFromRegistry(menu.shortCode);
    try {
      localStorage.removeItem(`${CUSTOMER_THEME_PREFIX}${menu.shortCode}`);
    } catch {
      // Ignore
    }
  }
  if (key) {
    clearDraftAutosave(key);
  }
}

// 7-Day Trash Storage Management
export function loadTrashMenus(): TrashedMenuItem[] {
  try {
    const raw = localStorage.getItem(TRASH_LIST_KEY);
    if (!raw) return [];
    const items = JSON.parse(raw) as TrashedMenuItem[];
    if (!Array.isArray(items)) return [];
    const now = Date.now();
    // Auto-delete forever once 7 days have passed
    const valid = items.filter((entry) => now - entry.deletedAt < SEVEN_DAYS_MS);
    if (valid.length !== items.length) {
      localStorage.setItem(TRASH_LIST_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveTrashMenus(items: TrashedMenuItem[]): void {
  try {
    const now = Date.now();
    const valid = items.filter((entry) => now - entry.deletedAt < SEVEN_DAYS_MS);
    localStorage.setItem(TRASH_LIST_KEY, JSON.stringify(valid));
  } catch {
    // Ignore quota issues
  }
}

export function getTrashDaysRemaining(deletedAt: number): number {
  const remainingMs = Math.max(0, SEVEN_DAYS_MS - (Date.now() - deletedAt));
  return Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
}

// FEATURE 4: Automatic Link Health Check & Auto-Fix
export interface LinkHealthStatus {
  healthy: boolean;
  reason?: string;
  shortUrl: string;
  testUrl: string;
}

export function checkMenuLinkHealth(
  menu: MenuData,
  allMenus: MenuData[] = []
): LinkHealthStatus {
  const code = (menu.shortCode || '').trim();
  const shortUrl = buildShortMenuLink(code || 'broken', menu.customDomain);
  const testUrl = buildLocalTestMenuLink(code || 'broken');

  if (!code || !/^[a-zA-Z0-9_-]{2,40}$/.test(code)) {
    return { healthy: false, reason: 'invalid_code', shortUrl, testUrl };
  }

  if (isShortCodeDeleted(code)) {
    return { healthy: false, reason: 'deleted_code', shortUrl, testUrl };
  }

  // Must use Hash Routing #/m/ and never expose forbidden strings
  if (!shortUrl.includes('/#/m/') || !testUrl.includes('/#/m/')) {
    return { healthy: false, reason: 'missing_hash_route', shortUrl, testUrl };
  }
  const forbiddenCheck = ['google', 'studio', 'ai-studio', 'appspot'];
  if (forbiddenCheck.some((bad) => shortUrl.toLowerCase().includes(bad))) {
    return { healthy: false, reason: 'forbidden_host', shortUrl, testUrl };
  }

  // Check duplicate short codes across other active menus
  const menuKey = menu.id || code;
  const hasDuplicate = allMenus.some(
    (other) => (other.id || other.shortCode) !== menuKey && other.shortCode === code
  );
  if (hasDuplicate) {
    return { healthy: false, reason: 'duplicate_code', shortUrl, testUrl };
  }

  // Must exist in registry so customer view resolves immediately
  const registered = loadMenuFromRegistry(code);
  if (!registered) {
    return { healthy: false, reason: 'not_registered', shortUrl, testUrl };
  }

  return { healthy: true, shortUrl, testUrl };
}

export function repairMenuLink(
  menu: MenuData,
  allMenus: MenuData[] = []
): {
  repairedMenu: MenuData;
  shortUrl: string;
  testUrl: string;
  wasRepaired: boolean;
} {
  const health = checkMenuLinkHealth(menu, allMenus);
  if (health.healthy) {
    return {
      repairedMenu: menu,
      shortUrl: health.shortUrl,
      testUrl: health.testUrl,
      wasRepaired: false,
    };
  }

  const existingOtherCodes = allMenus
    .filter((m) => (m.id || m.shortCode) !== (menu.id || menu.shortCode))
    .map((m) => m.shortCode || '');

  let nextCode = (menu.shortCode || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (
    !nextCode ||
    nextCode.length < 2 ||
    isShortCodeDeleted(nextCode) ||
    existingOtherCodes.includes(nextCode)
  ) {
    nextCode = slugifyClientCode(menu.restaurantNameEn || 'menu', existingOtherCodes);
  }

  const repairedMenu: MenuData = {
    ...menu,
    shortCode: nextCode,
    customDomain: sanitizeDomainInput(menu.customDomain) || undefined,
  };

  unmarkCodeDeleted(nextCode);
  saveMenuToRegistry(nextCode, repairedMenu);

  return {
    repairedMenu,
    shortUrl: buildShortMenuLink(nextCode, repairedMenu.customDomain),
    testUrl: buildLocalTestMenuLink(nextCode),
    wasRepaired: true,
  };
}

// Auto-save work-in-progress draft (does NOT publish customer link until Confirm Edits)
export function saveDraftAutosave(clientKey: string, menu: MenuData): void {
  try {
    localStorage.setItem(`${AUTOSAVE_DRAFT_PREFIX}${clientKey}`, JSON.stringify(menu));
  } catch {
    // Ignore quota issues
  }
}

export function loadDraftAutosave(clientKey: string): MenuData | null {
  try {
    const raw = localStorage.getItem(`${AUTOSAVE_DRAFT_PREFIX}${clientKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as MenuData;
  } catch {
    return null;
  }
}

export function clearDraftAutosave(clientKey: string): void {
  try {
    localStorage.removeItem(`${AUTOSAVE_DRAFT_PREFIX}${clientKey}`);
  } catch {
    // Ignore
  }
}

// Multi-Client Storage Helpers
export function loadClientMenus(fallbackMenu: MenuData): MenuData[] {
  try {
    const raw = localStorage.getItem(CLIENTS_LIST_KEY);
    if (raw !== null) {
      const list = JSON.parse(raw) as MenuData[];
      if (Array.isArray(list)) {
        return list.map((m) => ({
          ...m,
          whatsappPhone: m.whatsappPhone !== undefined ? m.whatsappPhone : m.phone,
          keepOriginalLogo: m.keepOriginalLogo !== false,
          menuLanguageMode: m.menuLanguageMode || 'both',
        }));
      }
    }
  } catch {
    // Ignore parse error
  }
  const initial: MenuData = {
    ...fallbackMenu,
    id: fallbackMenu.id || 'client-1',
    shortCode: fallbackMenu.shortCode || 'nile-grill',
    whatsappPhone: fallbackMenu.whatsappPhone || fallbackMenu.phone,
    keepOriginalLogo: fallbackMenu.keepOriginalLogo !== false,
    menuLanguageMode: fallbackMenu.menuLanguageMode || 'both',
    allowCustomerColorChoice: fallbackMenu.allowCustomerColorChoice ?? false,
    showQrCode: fallbackMenu.showQrCode ?? false,
    createdAt: fallbackMenu.createdAt || new Date().toISOString().slice(0, 10),
    isActive: fallbackMenu.isActive !== false,
  };
  saveClientMenus([initial]);
  return [initial];
}

export function saveClientMenus(list: MenuData[]): void {
  try {
    localStorage.setItem(CLIENTS_LIST_KEY, JSON.stringify(list));
    list.forEach((m) => {
      if (m.shortCode) saveMenuToRegistry(m.shortCode, m);
    });
  } catch {
    // Ignore quota issues
  }
}

// Customer Color Theme Persistence per menu
export function saveCustomerTheme(shortCode: string, theme: ThemeId): void {
  try {
    localStorage.setItem(`${CUSTOMER_THEME_PREFIX}${shortCode}`, theme);
  } catch {
    // Ignore
  }
}

export function loadCustomerTheme(shortCode: string): ThemeId | null {
  try {
    const saved = localStorage.getItem(`${CUSTOMER_THEME_PREFIX}${shortCode}`);
    return (saved as ThemeId) || null;
  } catch {
    return null;
  }
}

// Owner Password Management
export function getOwnerPassword(): string {
  try {
    return localStorage.getItem(OWNER_AUTH_PASSWORD_KEY) || DEFAULT_OWNER_PASSWORD;
  } catch {
    return DEFAULT_OWNER_PASSWORD;
  }
}

export function setOwnerPassword(newPassword: string): void {
  try {
    if (newPassword.trim()) {
      localStorage.setItem(OWNER_AUTH_PASSWORD_KEY, newPassword.trim());
    }
  } catch {
    // Ignore
  }
}

export function isOwnerSessionUnlocked(): boolean {
  try {
    return sessionStorage.getItem(OWNER_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOwnerSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      sessionStorage.setItem(OWNER_SESSION_KEY, 'true');
    } else {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

// Seller WhatsApp for Pricing Plans
export function getSellerWhatsapp(): string {
  try {
    return localStorage.getItem(SELLER_WHATSAPP_KEY) || '01012345678';
  } catch {
    return '01012345678';
  }
}

export function setSellerWhatsapp(phone: string): void {
  try {
    localStorage.setItem(SELLER_WHATSAPP_KEY, phone);
  } catch {
    // Ignore
  }
}

export function extractShortCodeFromLocation(): string | null {
  if (typeof window === 'undefined') return null;

  // 1. Primary Hash Routing: #/m/abc123 or #m=abc123
  const hash = window.location.hash || '';
  const hashRouteMatch = hash.match(/^#\/m\/([a-zA-Z0-9_-]+)\/?$/);
  if (hashRouteMatch && hashRouteMatch[1]) {
    return hashRouteMatch[1];
  }
  const hashEqMatch = hash.match(/^#m=([a-zA-Z0-9_-]+)$/);
  if (hashEqMatch && hashEqMatch[1]) {
    return hashEqMatch[1];
  }

  // 2. Fallback query ?m=code or ?menu=code
  const params = new URLSearchParams(window.location.search);
  const queryCode = params.get('m') || params.get('menu');
  if (queryCode && queryCode.trim()) {
    return queryCode.trim();
  }

  // 3. Fallback path /m/code
  const pathMatch = window.location.pathname.match(/\/m\/([a-zA-Z0-9_-]+)\/?$/);
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1];
  }

  return null;
}

export function resolveWelcomePhrase(menu: MenuData, lang: Language): string {
  if (menu.showWelcomePhrase === false) return '';
  const ar = (menu.welcomeAr || '').trim();
  const en = (menu.welcomeEn || '').trim();
  if (!ar && !en) return '';
  if (lang === 'ar') return ar || en;
  return en || ar;
}
