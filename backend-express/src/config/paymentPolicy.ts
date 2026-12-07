/**
 * SKEY STORE — PAYMENT POLICY (single source of truth)
 *
 * 1. CASH_ON_DELIVERY   → ENABLED              (selectable, fully supported)
 * 2. VISA_MASTERCARD    → PENDING_PROVIDER     (documented, not selectable)
 * 3. YEMENI_E_WALLETS   → PENDING_PROVIDER     (documented, not selectable)
 * 4. BANK_TRANSFER      → PENDING_VERIFICATION (documented, not selectable)
 *
 * Rules:
 * - Order creation accepts ONLY methods with status 'enabled'.
 * - Pending methods are exposed in the API for documentation/transparency
 *   but are never selectable; the Backend guard rejects them regardless of
 *   what any UI sends.
 * - Activating an electronic method later = flip its status here (plus its
 *   provider integration) — no API contract change, no DB change.
 */
export type PaymentMethodStatus =
  | 'enabled'
  | 'pending_provider'
  | 'pending_verification'
  | 'disabled';

export interface PaymentMethodPolicy {
  code: string;
  name: string;
  nameAr: string;
  status: PaymentMethodStatus;
  /** Only enabled methods can be chosen at checkout and accepted by POST /orders. */
  selectable: boolean;
  /** Shown to the customer next to pending methods (e.g. "قريباً"). */
  customerNote: string | null;
}

export const PAYMENT_POLICY: PaymentMethodPolicy[] = [
  {
    code: 'cash',
    name: 'Cash on Delivery',
    nameAr: 'الدفع عند الاستلام',
    status: 'enabled',
    selectable: true,
    customerNote: null,
  },
  {
    code: 'card',
    name: 'Visa / Mastercard',
    nameAr: 'فيزا / ماستركارد',
    status: 'pending_provider',
    selectable: false,
    customerNote: 'قريباً — بانتظار تكامل مزود الدفع',
  },
  {
    code: 'wallet',
    name: 'Yemeni E-Wallets',
    nameAr: 'المحافظ الإلكترونية اليمنية',
    status: 'pending_provider',
    selectable: false,
    customerNote: 'قريباً — بانتظار تكامل مزود الدفع',
  },
  {
    code: 'bank_transfer',
    name: 'Bank Transfer',
    nameAr: 'التحويل البنكي',
    status: 'pending_verification',
    selectable: false,
    customerNote: 'قيد إعداد آلية التحقق من التحويلات',
  },
];

/** The only codes accepted by POST /api/v1/orders (currently: cash only). */
export const SELECTABLE_PAYMENT_METHODS: string[] = PAYMENT_POLICY.filter((m) => m.selectable).map(
  (m) => m.code
);

export const getPaymentMethodPolicy = (code: string): PaymentMethodPolicy | undefined =>
  PAYMENT_POLICY.find((m) => m.code === code);
