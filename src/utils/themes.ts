import { CustomerThemeId, ThemeId } from '../types/menu';

export interface MenuThemeConfig {
  id: ThemeId;
  labelAr: string;
  labelEn: string;
  isDark: boolean;
  swatchPrimary: string;
  swatchSecondary: string;
  canvasBg: string;
  surfaceBg: string;
  surfaceElevated: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  accentSoftBg: string;
  tabActiveBg: string;
  tabActiveText: string;
  tabInactiveBg: string;
  tabInactiveText: string;
  badgeGoldBg: string;
  badgeGoldText: string;
  heroPatternColor: string;
}

export const CUSTOMER_THEME_IDS: CustomerThemeId[] = [
  'black-gold',
  'red-black',
  'green-white',
  'blue-white',
];

export const MENU_THEMES: Record<ThemeId, MenuThemeConfig> = {
  'black-gold': {
    id: 'black-gold',
    labelAr: 'أسود ودهبي',
    labelEn: 'Black and Gold',
    isDark: true,
    swatchPrimary: '#0E0E10',
    swatchSecondary: '#D4AF37',
    canvasBg: '#0B0B0D',
    surfaceBg: '#141418',
    surfaceElevated: '#1C1C22',
    borderColor: 'rgba(212, 175, 55, 0.22)',
    textPrimary: '#F7F4EC',
    textSecondary: '#B3ADA0',
    accentBg: '#D4AF37',
    accentText: '#0E0E10',
    accentBorder: '#D4AF37',
    accentSoftBg: 'rgba(212, 175, 55, 0.14)',
    tabActiveBg: '#D4AF37',
    tabActiveText: '#0E0E10',
    tabInactiveBg: '#1C1C22',
    tabInactiveText: '#D6D0C4',
    badgeGoldBg: '#D4AF37',
    badgeGoldText: '#0E0E10',
    heroPatternColor: 'rgba(212, 175, 55, 0.08)',
  },
  'red-black': {
    id: 'red-black',
    labelAr: 'أحمر وأسود',
    labelEn: 'Red and Black',
    isDark: true,
    swatchPrimary: '#111113',
    swatchSecondary: '#DC2626',
    canvasBg: '#0E0E11',
    surfaceBg: '#17171B',
    surfaceElevated: '#202026',
    borderColor: 'rgba(220, 38, 38, 0.28)',
    textPrimary: '#FAFAFA',
    textSecondary: '#A8A8B3',
    accentBg: '#DC2626',
    accentText: '#FFFFFF',
    accentBorder: '#DC2626',
    accentSoftBg: 'rgba(220, 38, 38, 0.16)',
    tabActiveBg: '#DC2626',
    tabActiveText: '#FFFFFF',
    tabInactiveBg: '#202026',
    tabInactiveText: '#D4D4D8',
    badgeGoldBg: '#F59E0B',
    badgeGoldText: '#111113',
    heroPatternColor: 'rgba(220, 38, 38, 0.1)',
  },
  'green-white': {
    id: 'green-white',
    labelAr: 'أخضر وأبيض',
    labelEn: 'Green and White',
    isDark: false,
    swatchPrimary: '#15803D',
    swatchSecondary: '#FFFFFF',
    canvasBg: '#F5F9F6',
    surfaceBg: '#FFFFFF',
    surfaceElevated: '#EBF3EE',
    borderColor: 'rgba(21, 128, 61, 0.18)',
    textPrimary: '#0F2418',
    textSecondary: '#4B6354',
    accentBg: '#15803D',
    accentText: '#FFFFFF',
    accentBorder: '#15803D',
    accentSoftBg: 'rgba(21, 128, 61, 0.1)',
    tabActiveBg: '#15803D',
    tabActiveText: '#FFFFFF',
    tabInactiveBg: '#EBF3EE',
    tabInactiveText: '#1E3A2A',
    badgeGoldBg: '#D97706',
    badgeGoldText: '#FFFFFF',
    heroPatternColor: 'rgba(21, 128, 61, 0.06)',
  },
  'blue-white': {
    id: 'blue-white',
    labelAr: 'أزرق وأبيض',
    labelEn: 'Blue and White',
    isDark: false,
    swatchPrimary: '#1D4ED8',
    swatchSecondary: '#FFFFFF',
    canvasBg: '#F4F7FC',
    surfaceBg: '#FFFFFF',
    surfaceElevated: '#EBF1FA',
    borderColor: 'rgba(29, 78, 216, 0.18)',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accentBg: '#1D4ED8',
    accentText: '#FFFFFF',
    accentBorder: '#1D4ED8',
    accentSoftBg: 'rgba(29, 78, 216, 0.1)',
    tabActiveBg: '#1D4ED8',
    tabActiveText: '#FFFFFF',
    tabInactiveBg: '#EBF1FA',
    tabInactiveText: '#1E293B',
    badgeGoldBg: '#D97706',
    badgeGoldText: '#FFFFFF',
    heroPatternColor: 'rgba(29, 78, 216, 0.06)',
  },
  'brown-beige': {
    id: 'brown-beige',
    labelAr: 'بني وبيج',
    labelEn: 'Brown and Beige',
    isDark: false,
    swatchPrimary: '#5C3A21',
    swatchSecondary: '#F5ECE0',
    canvasBg: '#F7F1E8',
    surfaceBg: '#FFFDF9',
    surfaceElevated: '#EFE4D4',
    borderColor: 'rgba(92, 58, 33, 0.18)',
    textPrimary: '#2D1B0E',
    textSecondary: '#6F523B',
    accentBg: '#6B4226',
    accentText: '#FFFFFF',
    accentBorder: '#6B4226',
    accentSoftBg: 'rgba(107, 66, 38, 0.1)',
    tabActiveBg: '#6B4226',
    tabActiveText: '#FFFFFF',
    tabInactiveBg: '#EFE4D4',
    tabInactiveText: '#3E2716',
    badgeGoldBg: '#C27803',
    badgeGoldText: '#FFFFFF',
    heroPatternColor: 'rgba(107, 66, 38, 0.07)',
  },
  'pink-white': {
    id: 'pink-white',
    labelAr: 'وردي وأبيض',
    labelEn: 'Pink and White',
    isDark: false,
    swatchPrimary: '#DB2777',
    swatchSecondary: '#FFF5F9',
    canvasBg: '#FDF6F9',
    surfaceBg: '#FFFFFF',
    surfaceElevated: '#FCE8F1',
    borderColor: 'rgba(219, 39, 119, 0.18)',
    textPrimary: '#2D1020',
    textSecondary: '#73455E',
    accentBg: '#DB2777',
    accentText: '#FFFFFF',
    accentBorder: '#DB2777',
    accentSoftBg: 'rgba(219, 39, 119, 0.1)',
    tabActiveBg: '#DB2777',
    tabActiveText: '#FFFFFF',
    tabInactiveBg: '#FCE8F1',
    tabInactiveText: '#581C3C',
    badgeGoldBg: '#D97706',
    badgeGoldText: '#FFFFFF',
    heroPatternColor: 'rgba(219, 39, 119, 0.06)',
  },
};
