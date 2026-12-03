import {
  MenuData,
  PartColorMeta,
  SelectiveColorPartKey,
  TemplateColors,
  ThemeId,
} from '../types/menu';
import { MENU_THEMES } from './themes';

export interface SelectivePartDefinition {
  key: SelectiveColorPartKey;
  labelAr: string;
  labelEn: string;
  sliderMode: 'opacity' | 'shade';
  sliderLabelAr: string;
  sliderLabelEn: string;
}

export const SELECTIVE_COLOR_PARTS: SelectivePartDefinition[] = [
  {
    key: 'heroOverlay',
    labelAr: 'اللون فوق الفيديو / الصورة',
    labelEn: 'Hero Background Overlay',
    sliderMode: 'opacity',
    sliderLabelAr: 'الشفافية',
    sliderLabelEn: 'Opacity',
  },
  {
    key: 'restaurantName',
    labelAr: 'لون اسم المطعم',
    labelEn: 'Restaurant Name Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'restaurantSubtitle',
    labelAr: 'لون الوصف',
    labelEn: 'Restaurant Subtitle Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'installBtnBg',
    labelAr: 'لون زرار التثبيت',
    labelEn: 'Install Button Background',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'installBtnText',
    labelAr: 'لون نص زرار التثبيت',
    labelEn: 'Install Button Text Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'categoryTitle',
    labelAr: 'لون عناوين الأقسام',
    labelEn: 'Category Title Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'itemCardBg',
    labelAr: 'خلفية كارت الصنف',
    labelEn: 'Item Card Background',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'itemName',
    labelAr: 'لون اسم الصنف',
    labelEn: 'Item Name Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'priceColor',
    labelAr: 'لون السعر',
    labelEn: 'Item Price Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'bottomBarBg',
    labelAr: 'لون الشريط السفلي',
    labelEn: 'Bottom Bar Background',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
  {
    key: 'pageBg',
    labelAr: 'لون خلفية المنيو كله',
    labelEn: 'Page Background Color',
    sliderMode: 'shade',
    sliderLabelAr: 'درجة اللون (فاتح ← غامق)',
    sliderLabelEn: 'Shade (Light → Dark)',
  },
];

export const SELECTIVE_PART_KEYS: SelectiveColorPartKey[] =
  SELECTIVE_COLOR_PARTS.map((p) => p.key);

export interface SelectiveQuickPreset {
  id: 'classic-gold' | 'luxury-black' | 'natural-green';
  labelAr: string;
  labelEn: string;
  swatchMain: string;
  swatchBg: string;
  colors: Record<SelectiveColorPartKey, string>;
}

export const SELECTIVE_QUICK_PRESETS: SelectiveQuickPreset[] = [
  {
    id: 'classic-gold',
    labelAr: 'ذهبي كلاسيك',
    labelEn: 'Classic Gold',
    swatchMain: '#C9A24B',
    swatchBg: '#0F0F0F',
    colors: {
      heroOverlay: '#00000080',
      restaurantName: '#FFFFFF',
      restaurantSubtitle: '#FDE68A',
      installBtnBg: '#C9A24B',
      installBtnText: '#0F0F0F',
      categoryTitle: '#C9A24B',
      itemCardBg: '#18181B',
      itemName: '#FAF7F2',
      priceColor: '#C9A24B',
      bottomBarBg: '#141416',
      pageBg: '#0F0F0F',
    },
  },
  {
    id: 'luxury-black',
    labelAr: 'أسود فاخر',
    labelEn: 'Luxury Black',
    swatchMain: '#E4E4E7',
    swatchBg: '#09090B',
    colors: {
      heroOverlay: '#00000099',
      restaurantName: '#FFFFFF',
      restaurantSubtitle: '#D4D4D8',
      installBtnBg: '#FFFFFF',
      installBtnText: '#09090B',
      categoryTitle: '#F4F4F5',
      itemCardBg: '#171717',
      itemName: '#FAFAFA',
      priceColor: '#E5E7EB',
      bottomBarBg: '#0A0A0A',
      pageBg: '#09090B',
    },
  },
  {
    id: 'natural-green',
    labelAr: 'أخضر طبيعي',
    labelEn: 'Natural Green',
    swatchMain: '#15803D',
    swatchBg: '#F4FAF6',
    colors: {
      heroOverlay: '#0B241673',
      restaurantName: '#FFFFFF',
      restaurantSubtitle: '#DCFCE7',
      installBtnBg: '#15803D',
      installBtnText: '#FFFFFF',
      categoryTitle: '#15803D',
      itemCardBg: '#FFFFFF',
      itemName: '#0F2418',
      priceColor: '#16A34A',
      bottomBarBg: '#FFFFFF',
      pageBg: '#F4FAF6',
    },
  },
];

function clamp(num: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, num));
}

function toTwoHex(n: number): string {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
}

export function normalizeHex6(raw: string, fallback = '#000000'): string {
  const cleaned = (raw || '').trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const [r, g, b] = cleaned.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned) || /^[0-9a-fA-F]{8}$/.test(cleaned)) {
    return `#${cleaned.slice(0, 6).toUpperCase()}`;
  }
  return fallback.toUpperCase();
}

export function parseHexWithAlpha(
  raw: string | undefined,
  fallbackHex = '#000000',
  fallbackAlphaPct = 100
): { hex6: string; alphaPct: number } {
  const cleaned = (raw || '').trim().replace('#', '');
  if (/^[0-9a-fA-F]{8}$/.test(cleaned)) {
    const alphaByte = parseInt(cleaned.slice(6, 8), 16);
    return {
      hex6: `#${cleaned.slice(0, 6).toUpperCase()}`,
      alphaPct: Math.round((alphaByte / 255) * 100),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned) || /^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      hex6: normalizeHex6(`#${cleaned}`, fallbackHex),
      alphaPct: fallbackAlphaPct,
    };
  }
  return { hex6: normalizeHex6(fallbackHex), alphaPct: fallbackAlphaPct };
}

export function applyOpacityToHex(baseHex: string, opacityPct: number): string {
  const hex6 = normalizeHex6(baseHex, '#000000');
  const pct = clamp(Math.round(opacityPct), 0, 100);
  const alphaByte = Math.round((pct / 100) * 255);
  return `${hex6}${toTwoHex(alphaByte)}`;
}

/**
 * 0% -> very light tint (+white), 50% -> exact base color, 100% -> deep dark shade (+black)
 */
export function applyShadeToHex(baseHex: string, shadePct: number): string {
  const hex6 = normalizeHex6(baseHex, '#C9A24B');
  const pct = clamp(shadePct, 0, 100);
  const r = parseInt(hex6.slice(1, 3), 16);
  const g = parseInt(hex6.slice(3, 5), 16);
  const b = parseInt(hex6.slice(5, 7), 16);

  if (pct === 50) return hex6;

  if (pct < 50) {
    // 50 -> 0 mixes 0% -> 84% toward white
    const t = ((50 - pct) / 50) * 0.84;
    const nr = r + (255 - r) * t;
    const ng = g + (255 - g) * t;
    const nb = b + (255 - b) * t;
    return `#${toTwoHex(nr)}${toTwoHex(ng)}${toTwoHex(nb)}`;
  }

  // 50 -> 100 mixes 0% -> 82% toward black
  const t = ((pct - 50) / 50) * 0.82;
  const nr = r * (1 - t);
  const ng = g * (1 - t);
  const nb = b * (1 - t);
  return `#${toTwoHex(nr)}${toTwoHex(ng)}${toTwoHex(nb)}`;
}

export function computePartColorValue(
  key: SelectiveColorPartKey,
  baseHex: string,
  sliderPct: number
): string {
  if (key === 'heroOverlay') {
    return applyOpacityToHex(baseHex, sliderPct);
  }
  return applyShadeToHex(baseHex, sliderPct);
}

export function getDefaultPartColorValue(
  key: SelectiveColorPartKey,
  menu: MenuData,
  baseColors?: Partial<TemplateColors>
): string {
  const baseTheme = MENU_THEMES[menu.theme] || MENU_THEMES['black-gold'];
  const primary = baseColors?.primary || baseTheme.accentBg;
  const secondary = baseColors?.secondary || baseTheme.surfaceBg;
  const background = menu.menuBgColor?.trim() || baseColors?.background || baseTheme.canvasBg;
  const text = baseColors?.text || baseTheme.textPrimary;

  switch (key) {
    case 'heroOverlay':
      return '#00000080';
    case 'restaurantName':
      return '#FFFFFF';
    case 'restaurantSubtitle':
      return '#F3F4F6';
    case 'installBtnBg':
      return '#FFFFFF';
    case 'installBtnText':
      return '#0F172A';
    case 'categoryTitle':
      return primary;
    case 'itemCardBg':
      return secondary;
    case 'itemName':
      return text;
    case 'priceColor':
      return primary;
    case 'bottomBarBg':
      return secondary;
    case 'pageBg':
      return background;
  }
}

export function resolvePartMetaForEditor(
  key: SelectiveColorPartKey,
  colors: TemplateColors | undefined,
  menu: MenuData
): PartColorMeta {
  const existingMeta = colors?.partMeta?.[key];
  const currentValue = colors?.[key];

  if (existingMeta?.base) {
    return {
      base: normalizeHex6(existingMeta.base),
      shade: clamp(existingMeta.shade, 0, 100),
    };
  }

  const fallbackVal = getDefaultPartColorValue(key, menu, colors);
  const effectiveVal = currentValue || fallbackVal;

  if (key === 'heroOverlay') {
    const { hex6, alphaPct } = parseHexWithAlpha(effectiveVal, '#000000', 50);
    return { base: hex6, shade: alphaPct };
  }

  return {
    base: normalizeHex6(effectiveVal, '#C9A24B'),
    shade: 50,
  };
}
