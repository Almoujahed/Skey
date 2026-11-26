// Ethiopian Birr (ETB) currency utilities
// Exchange rates (approximate - in production, fetch from API)
const EXCHANGE_RATES = {
  ETB: 1,
  USD: 0.0175,    // 1 ETB = ~0.0175 USD
  EUR: 0.0162,    // 1 ETB = ~0.0162 EUR
  GBP: 0.0138,    // 1 ETB = ~0.0138 GBP
  SAR: 0.0656,    // 1 ETB = ~0.0656 SAR
  AED: 0.0643,    // 1 ETB = ~0.0643 AED
  KES: 2.28,      // 1 ETB = ~2.28 KES
  SDG: 10.5,      // 1 ETB = ~10.5 SDG
  EGP: 0.85,      // 1 ETB = ~0.85 EGP
  JPY: 2.63,      // 1 ETB = ~2.63 JPY
};

const CURRENCY_SYMBOLS = {
  ETB: 'Br',
  USD: '$',
  EUR: '€',
  GBP: '£',
  SAR: '﷼',
  AED: 'د.إ',
  KES: 'KSh',
  SDG: 'ج.س',
  EGP: 'ج.م',
  JPY: '¥',
};

const CURRENCY_NAMES = {
  ETB: { ar: 'البر الإثيوبي', en: 'Ethiopian Birr' },
  USD: { ar: 'دولار أمريكي', en: 'US Dollar' },
  EUR: { ar: 'يورو', en: 'Euro' },
  GBP: { ar: 'جنيه إسترليني', en: 'British Pound' },
  SAR: { ar: 'ريال سعودي', en: 'Saudi Riyal' },
  AED: { ar: 'درهم إماراتي', en: 'UAE Dirham' },
  KES: { ar: 'شيلينغ كيني', en: 'Kenyan Shilling' },
  SDG: { ar: 'جنيه سوداني', en: 'Sudanese Pound' },
  EGP: { ar: 'جنيه مصري', en: 'Egyptian Pound' },
  JPY: { ar: 'ين ياباني', en: 'Japanese Yen' },
};

export function formatETB(amount, locale = 'ar') {
  const symbol = locale === 'ar' ? 'بر' : 'Br';
  const formatted = Number(amount || 0).toFixed(2);
  return locale === 'ar' ? `${formatted} ${symbol}` : `${symbol} ${formatted}`;
}

export function convertCurrency(amountETB, targetCurrency) {
  const rate = EXCHANGE_RATES[targetCurrency] || 1;
  return amountETB * rate;
}

export function formatCurrency(amountETB, targetCurrency, locale = 'ar') {
  const converted = convertCurrency(amountETB, targetCurrency);
  const symbol = CURRENCY_SYMBOLS[targetCurrency] || targetCurrency;
  const formatted = converted.toFixed(2);
  return locale === 'ar' ? `${formatted} ${symbol}` : `${symbol} ${formatted}`;
}

export function getCurrencyName(currencyCode, locale = 'ar') {
  return CURRENCY_NAMES[currencyCode]?.[locale] || currencyCode;
}

export function getAllCurrencies() {
  return Object.keys(EXCHANGE_RATES).map(code => ({
    code,
    symbol: CURRENCY_SYMBOLS[code],
    nameAr: CURRENCY_NAMES[code]?.ar,
    nameEn: CURRENCY_NAMES[code]?.en,
  }));
}

// Ethiopian tax rate (VAT)
export const VAT_RATE = 0.15; // 15%

export function calculateVAT(amount) {
  return amount * VAT_RATE;
}

export function calculateTotalWithVAT(subtotal, deliveryFee = 0, discount = 0) {
  const afterDiscount = subtotal - discount;
  const vat = calculateVAT(afterDiscount);
  return afterDiscount + vat + deliveryFee;
}

export function formatPrice(price, locale = 'ar') {
  return formatETB(price, locale);
}

export function getDeliveryFee(subtotal) {
  // Free delivery for orders over 500 ETB
  return subtotal >= 500 ? 0 : 30;
}
