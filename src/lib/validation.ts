// Validation constraints synchronized verbatim with firebase-blueprint.json & firestore.rules

export const BLUEPRINT_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_\-]+$/,
  PHONE_REGEX: /^[0-9+\-\s]{10,15}$/,
  PINCODE_REGEX: /^[1-9][0-9]{5}$/,
  ORDER_NUMBER_REGEX: /^OD[A-Z0-9\-]+$/,
  DISPLAY_NAME_MAX: 100,
  PHONE_MAX: 20,
  ADDRESS_NAME_MAX: 100,
  ADDRESS_LINE_MAX: 200,
  CITY_STATE_MAX: 80,
  SHIPPING_ADDRESS_LINE_MAX: 360,
  VARIANT_MAX: 80,
  PROMO_MAX: 24,
  PREFERRED_CATEGORIES_MAX: 8,
  MAX_ITEM_QTY: 10,
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidIndianPincode(pincode: string): boolean {
  return BLUEPRINT_LIMITS.PINCODE_REGEX.test(pincode.trim());
}

export function isValidPhone(phone: string): boolean {
  return BLUEPRINT_LIMITS.PHONE_REGEX.test(phone.trim());
}

export function isValidDocId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && BLUEPRINT_LIMITS.ID_REGEX.test(id);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calcDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
