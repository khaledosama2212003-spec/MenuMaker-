export type Language = 'ar' | 'en';

export type MenuLanguageMode = 'ar' | 'en' | 'both';

export type CustomerThemeId =
  | 'black-gold'
  | 'red-black'
  | 'green-white'
  | 'blue-white';

export type ThemeId = CustomerThemeId | 'brown-beige' | 'pink-white';

export type RestaurantTypeId =
  | 'restaurant'
  | 'cafe'
  | 'fast-food'
  | 'grill'
  | 'seafood'
  | 'pizza'
  | 'burger'
  | 'shawarma'
  | 'foul-taameya'
  | 'sweets'
  | 'juice'
  | 'bakery';

export interface GalleryPhoto {
  slot: number; // 1 to 60
  image: string;
  caption: string;
  sizeKb?: number;
}

export interface MenuBranch {
  id: string;
  nameAr: string;
  nameEn: string;
  addressAr: string;
  addressEn: string;
  phone?: string;
  whatsapp?: string;
  workingHours?: string;
}

export interface MenuItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  image: string;
  originalImage?: string;
  imageSizeKb?: number;
  isBestSeller: boolean;
  isAvailable?: boolean;
  isEnhanced?: boolean;
}

export interface MenuCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  items: MenuItem[];
}

export interface MenuData {
  id?: string;
  shortCode?: string;
  customDomain?: string;
  restaurantType?: RestaurantTypeId;
  restaurantNameAr: string;
  restaurantNameEn: string;

  // Menu Language Mode (Admin Controlled: 'ar' | 'en' | 'both')
  menuLanguageMode?: MenuLanguageMode;

  // 5 Phone Number Fields
  phone: string; // 1. Main Phone Number (Required - Call Now)
  whatsappPhone?: string; // 2. WhatsApp Number (Required - Order on WhatsApp)
  phone2?: string; // 3. Second Phone (Optional)
  phone3?: string; // 4. Third Phone (Optional)
  phone4?: string; // 5. Fourth Phone (Optional)

  // Address Fields
  addressAr?: string;
  addressEn?: string;

  // Up to 10 Branches (All Optional)
  branches?: MenuBranch[];

  // Welcome Phrase under Logo
  welcomeAr?: string;
  welcomeEn?: string;
  showWelcomePhrase?: boolean;

  // Working hours & service modes & fees
  openTime?: string; // HH:mm
  closeTime?: string; // HH:mm
  hasDelivery?: boolean;
  hasTakeaway?: boolean;
  hasDineIn?: boolean;
  minOrder?: number;
  deliveryFee?: number;

  // 60 Optional Restaurant Gallery Photos
  galleryPhotos?: GalleryPhoto[];

  // Logo & Logo Preservation Toggle (Default ON: keeps original background/colors/shape)
  logo: string;
  originalLogo?: string;
  keepOriginalLogo?: boolean;

  // Colors & Optional Customer Color Choice Toggle (Default OFF)
  theme: ThemeId;
  allowCustomerColorChoice?: boolean;

  // Optional QR Code Toggle (Default OFF)
  showQrCode?: boolean;

  categories: MenuCategory[];
  createdAt?: string;
  isActive?: boolean;
}

export interface TrashedMenuItem {
  menu: MenuData;
  deletedAt: number; // Unix timestamp ms (auto-purged after 7 days)
}

export interface MenuTemplate {
  id: string;
  group: 'restaurants' | 'cafes' | 'fast-food' | 'sweets';
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  restaurantType: RestaurantTypeId;
  theme: ThemeId;
  categories: MenuCategory[];
}
