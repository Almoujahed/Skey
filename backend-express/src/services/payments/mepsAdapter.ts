import crypto from 'crypto';
import { ServiceUnavailableError } from '../../utils/errors';
import type { PaymentProviderAdapter, PaymentIntentInput, PaymentIntentResult, VerifiedWebhookEvent } from './providerAdapter';
import { registerPaymentProvider } from './providerAdapter';

/**
 * MEPS adapter — DORMANT. Real integration requires, from the merchant
 * onboarding with MEPS (mepspay.com): API base URL, merchant credentials,
 * webhook secret, and their official API documentation. Nothing here
 * fabricates endpoints or transactions:
 *
 * - createIntent: refuses to run without MEPS credentials.
 * - verifyWebhook: implements standard HMAC-SHA256 signature verification
 *   (MEPS_WEBHOOK_SECRET). When the secret is absent every webhook is
 *   rejected (returns null). Adjust the header/payload specifics per the
 *   official MEPS docs once received — the surrounding machinery
 *   (idempotency, reconciliation, audit) does not change.
 */

const hasCredentials = (): boolean => Boolean(process.env.MEPS_API_KEY);

const timingSafeEqualString = (a: string, b: string): boolean => {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

const canonicalJson = (value: unknown): string => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  const sorted = Object.keys(value as Record<string, unknown>)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalJson((value as Record<string, unknown>)[k])}`);
  return `{${sorted.join(',')}}`;
};

export const mepsAdapter: PaymentProviderAdapter = {
  code: 'meps',
  methods: ['card', 'wallet'],

  async createIntent(_input: PaymentIntentInput): Promise<PaymentIntentResult> {
    if (!hasCredentials()) {
      throw new ServiceUnavailableError(
        'MEPS provider is not configured — merchant onboarding and API credentials are required before card/wallet payments can be initiated.'
      );
    }
    // Real MEPS API call goes here once the official API docs are provided.
    // Intentionally NOT implemented with guessed endpoints.
    throw new ServiceUnavailableError('MEPS integration pending official API documentation');
  },

  async verifyWebhook(
    headers: Record<string, string | undefined>,
    rawBody: string
  ): Promise<VerifiedWebhookEvent | null> {
    const secret = process.env.MEPS_WEBHOOK_SECRET;
    if (!secret) return null; // provider not configured → reject everything

    const signature = headers['x-meps-signature'] ?? headers['x-signature'];
    if (!signature) return null;

    const expected = crypto.createHmac('sha256', secret).update(canonicalJson(JSON.parse(rawBody))).digest('hex');
    if (!timingSafeEqualString(expected, signature)) return null;

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return null;
    }

    const providerRef = payload['transactionId'] ?? payload['reference'];
    const statusRaw = String(payload['status'] ?? '').toLowerCase();
    const status =
      statusRaw === 'success' || statusRaw === 'paid'
        ? 'paid'
        : statusRaw === 'failed'
          ? 'failed'
          : statusRaw === 'cancelled' || statusRaw === 'canceled'
            ? 'cancelled'
            : statusRaw === 'refunded'
              ? 'refunded'
              : null;
    const amount = Number(payload['amount']);
    const currency = typeof payload['currency'] === 'string' ? payload['currency'] : 'YER';

    if (!providerRef || !status || !Number.isFinite(amount)) return null;

    return { providerRef: String(providerRef), status, amount, currency, rawPayload: payload };
  },
};

registerPaymentProvider(mepsAdapter);
