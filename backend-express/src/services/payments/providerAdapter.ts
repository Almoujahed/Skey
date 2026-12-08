import { ValidationError } from '../../utils/errors';

/**
 * Payment Provider Adapter — the seam between PaymentService and any
 * provider (MEPS now, Omno or wallets later). PaymentService depends only
 * on this interface; providers are registered in the registry and stay
 * DORMANT until configured and enabled by policy.
 */
export interface PaymentIntentInput {
  orderId: string;
  amount: number;
  currency: string;
  idempotencyKey: string;
  /** Customer-facing return URL for hosted payment pages. */
  returnUrl?: string;
}

export interface PaymentIntentResult {
  providerRef: string;
  redirectUrl?: string;
  /** Raw provider payload to persist in payment.metadata. */
  raw?: Record<string, unknown>;
}

export interface VerifiedWebhookEvent {
  providerRef: string;
  status: 'paid' | 'failed' | 'cancelled' | 'refunded';
  amount: number;
  currency: string;
  rawPayload: Record<string, unknown>;
}

export interface PaymentProviderAdapter {
  readonly code: string;
  readonly methods: string[];

  /** Create a payment intent. Must throw ServiceUnavailableError when the
   *  provider is not configured — never fabricate transactions. */
  createIntent(input: PaymentIntentInput): Promise<PaymentIntentResult>;

  /**
   * Verify an incoming webhook: signature, replay tolerance, shape.
   * MUST return null (never throw) for anything untrusted. Amount integrity
   * against the local payment row is checked by PaymentService afterwards.
   */
  verifyWebhook(
    headers: Record<string, string | undefined>,
    rawBody: string
  ): Promise<VerifiedWebhookEvent | null>;
}

const registry = new Map<string, PaymentProviderAdapter>();

export const registerPaymentProvider = (adapter: PaymentProviderAdapter): void => {
  registry.set(adapter.code, adapter);
};

export const getProviderForMethod = (method: string): PaymentProviderAdapter | null => {
  for (const adapter of registry.values()) {
    if (adapter.methods.includes(method)) return adapter;
  }
  return null;
};

export const getProviderByCode = (code: string): PaymentProviderAdapter | null =>
  registry.get(code.toLowerCase()) ?? null;

export const listProviders = (): string[] => [...registry.keys()];

export const assertProviderReady = (method: string): PaymentProviderAdapter => {
  const adapter = getProviderForMethod(method);
  if (!adapter) {
    throw new ValidationError(`No payment provider adapter registered for method '${method}'`);
  }
  return adapter;
};
