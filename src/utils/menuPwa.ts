import { useCallback, useEffect, useState } from 'react';
import { Language, MenuData } from '../types/menu';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function getInstalledStorageKey(menuKey: string): string {
  return `menu_maker_pwa_installed_${menuKey}`;
}

export function isMenuPwaInstalledFlag(menuKey: string): boolean {
  try {
    return localStorage.getItem(getInstalledStorageKey(menuKey)) === 'true';
  } catch {
    return false;
  }
}

export function markMenuPwaInstalledFlag(menuKey: string): void {
  try {
    localStorage.setItem(getInstalledStorageKey(menuKey), 'true');
  } catch {
    // Ignore storage restriction
  }
}

async function buildMenuIconPng(
  menu: MenuData,
  restaurantName: string,
  size: number,
  safeScale = 1.0
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '/pwa-512x512.png';

  const pad = Math.round(size * (1 - safeScale) * 0.5);
  const innerSize = size - pad * 2;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, size, size);

  if (menu.logo) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = menu.logo;
      });
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, innerSize * 0.44, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, innerSize * 0.41, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        img,
        pad + innerSize * 0.09,
        pad + innerSize * 0.09,
        innerSize * 0.82,
        innerSize * 0.82
      );
      ctx.restore();
      return canvas.toDataURL('image/png');
    } catch {
      // Fallback to crisp monogram icon
    }
  }

  ctx.fillStyle = '#D4AF37';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(innerSize * 0.38)}px "Cairo", system-ui, sans-serif`;
  ctx.fillText((restaurantName || 'M').trim().slice(0, 2), size / 2, size / 2);
  return canvas.toDataURL('image/png');
}

export function useMenuPWA(
  menu: MenuData,
  shortCode: string,
  lang: Language,
  isPreviewMode: boolean
) {
  const menuKey = (menu.id || shortCode || menu.shortCode || 'default').replace(
    /^preview-/,
    ''
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [installedFlag, setInstalledFlag] = useState(() =>
    isMenuPwaInstalledFlag(menuKey)
  );

  useEffect(() => {
    setInstalledFlag(isMenuPwaInstalledFlag(menuKey));
  }, [menuKey]);

  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsStandalone(standalone);
    };
    checkStandalone();

    const mql = window.matchMedia('(display-mode: standalone)');
    mql.addEventListener?.('change', checkStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      markMenuPwaInstalledFlag(menuKey);
      setInstalledFlag(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      mql.removeEventListener?.('change', checkStandalone);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, [menuKey]);

  // Inject dynamic per-restaurant manifest when viewing live customer menu (not in editor preview)
  useEffect(() => {
    if (isPreviewMode) return;
    let cancelled = false;
    let manifestBlobUrl: string | null = null;

    const restaurantName =
      lang === 'ar'
        ? menu.restaurantNameAr || menu.restaurantNameEn || 'Menu'
        : menu.restaurantNameEn || menu.restaurantNameAr || 'Menu';

    const subtitle =
      lang === 'ar'
        ? menu.subtitleAr || menu.welcomeAr || restaurantName
        : menu.subtitleEn || menu.welcomeEn || restaurantName;

    const applyManifest = async () => {
      document.title = restaurantName;
      const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
      if (appleTitle) appleTitle.setAttribute('content', restaurantName.slice(0, 12));

      const [icon192, icon512, maskable512, apple180] = await Promise.all([
        buildMenuIconPng(menu, restaurantName, 192, 1.0),
        buildMenuIconPng(menu, restaurantName, 512, 1.0),
        buildMenuIconPng(menu, restaurantName, 512, 0.78),
        buildMenuIconPng(menu, restaurantName, 180, 0.9),
      ]);

      if (cancelled) return;
      if (appleIcon) appleIcon.setAttribute('href', apple180);

      const cleanCode = shortCode.replace(/^preview-/, '') || menu.shortCode || menuKey;
      const startUrl = `${window.location.origin}/?m=${encodeURIComponent(
        cleanCode
      )}#/m/${encodeURIComponent(cleanCode)}`;

      const manifestObj = {
        id: `/m/${cleanCode}`,
        name: restaurantName,
        short_name: restaurantName.slice(0, 12),
        description: subtitle,
        start_url: startUrl,
        scope: '/',
        display: 'standalone',
        theme_color: '#0F172A',
        background_color: '#0F172A',
        icons: [
          { src: icon192, sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: icon512, sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: maskable512, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      };

      const blob = new Blob([JSON.stringify(manifestObj)], {
        type: 'application/manifest+json',
      });
      manifestBlobUrl = URL.createObjectURL(blob);

      let link = document.querySelector('link[rel="manifest"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'manifest');
        document.head.appendChild(link);
      }
      link.setAttribute('href', manifestBlobUrl);
    };

    void applyManifest();
    return () => {
      cancelled = true;
      if (manifestBlobUrl) URL.revokeObjectURL(manifestBlobUrl);
    };
  }, [isPreviewMode, menu.logo, menu.restaurantNameAr, menu.restaurantNameEn, menu.subtitleAr, menu.subtitleEn, shortCode, lang, menuKey]);

  const triggerNativeInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'unavailable'
  > => {
    if (!deferredPrompt) return 'unavailable';
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      markMenuPwaInstalledFlag(menuKey);
      setInstalledFlag(true);
      setDeferredPrompt(null);
      return 'accepted';
    }
    return 'dismissed';
  }, [deferredPrompt, menuKey]);

  const markInstalledManually = useCallback(() => {
    markMenuPwaInstalledFlag(menuKey);
    setInstalledFlag(true);
  }, [menuKey]);

  return {
    isInstalled: !isPreviewMode && (isStandalone || installedFlag),
    isIOS,
    canNativePrompt: Boolean(deferredPrompt),
    triggerNativeInstall,
    markInstalledManually,
  };
}
