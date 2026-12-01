import { Language } from '../types/menu';

export function normalizeEgyptianDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function buildTelHref(phone: string): string {
  const cleaned = normalizeEgyptianDigits(phone);
  if (!cleaned) return '#';
  return `tel:${cleaned}`;
}

/**
 * Formats Egyptian phone numbers for WhatsApp:
 * - Removes spaces, +, dashes, parentheses
 * - If starts with 01xxxxxxxxx (11 digits), converts to 201xxxxxxxxx
 */
export function formatWhatsAppNumber(rawPhone: string): string {
  let digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('01') && digits.length === 11) {
    digits = `20${digits.slice(1)}`;
  } else if (digits.startsWith('0') && digits.length >= 10 && !digits.startsWith('20')) {
    digits = `20${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppHref(
  whatsappPhone: string,
  restaurantName: string,
  lang: Language
): string {
  const waNumber = formatWhatsAppNumber(whatsappPhone);
  if (!waNumber) return '#';

  const safeName = restaurantName.trim() || (lang === 'ar' ? 'المطعم' : 'Restaurant');
  const message =
    lang === 'ar'
      ? `السلام عليكم، عايز أطلب من منيو مطعم ${safeName}`
      : `Hello, I want to order from ${safeName} menu.`;

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export function buildGoogleMapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address.trim()
  )}`;
}

export function isRestaurantOpenNow(openTime?: string, closeTime?: string): boolean | null {
  if (!openTime || !closeTime) return null;
  const [oh, om] = openTime.split(':').map(Number);
  const [ch, cm] = closeTime.split(':').map(Number);
  if (Number.isNaN(oh) || Number.isNaN(om) || Number.isNaN(ch) || Number.isNaN(cm)) {
    return null;
  }

  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const openMins = oh * 60 + om;
  const closeMins = ch * 60 + cm;

  if (openMins === closeMins) return true; // 24 hours
  if (closeMins > openMins) {
    return currentMins >= openMins && currentMins <= closeMins;
  }
  // Overnight schedule e.g. 12:00 to 02:00
  return currentMins >= openMins || currentMins <= closeMins;
}
