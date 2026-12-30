export const STORE_BASE_CURRENCY = (process.env.SKEY_BASE_CURRENCY || 'YER').toUpperCase();

export const normalizeCurrency = (value: unknown, fallback = STORE_BASE_CURRENCY): string => {
  const currency = String(value || fallback).trim().toUpperCase();
  return /^[A-Z]{3}$/.test(currency) ? currency : fallback;
};

export const roundMoney = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export const calculateDeliveryFee = (subtotal: number): number => (subtotal > 25 ? 0 : 4.99);
