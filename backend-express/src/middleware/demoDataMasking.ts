import { Request, Response, NextFunction } from 'express';
import { isReadOnlyMode } from './readOnlyGuard';

/**
 * Demo PII masking — active ONLY when API_READ_ONLY === 'true' (the same
 * flag as the read-only guard), so production responses are byte-identical
 * to today. It post-processes JSON responses of customer-data endpoints and
 * replaces personally identifiable values with masked placeholders while
 * KEEPING every field present and correctly typed, so the storefront/admin
 * UI keeps working for visual inspection.
 *
 * Nothing is hidden from the frontend by removing keys (that would break
 * rendering); values are masked instead. No database content is touched.
 *
 * Date instances are passed through untouched so timestamps survive
 * serialization (deep-copying them as plain objects would stringify to {}).
 *
 * Masked keys (matched case-insensitively anywhere in the payload tree):
 *  - phone / phoneNumber / mobile        -> '+••• ••• •••'
 *  - email                               -> '•••@domain' (domain preserved)
 *  - firstName / lastName / displayName  -> first letter + '.'
 *  - streetAddress / buildingName / apartmentNumber / postalCode /
 *    shortAddressCode / deliveryInstructions -> '••••••'
 *  - latitude / longitude                -> 0
 *
 * Applied only to customer-data paths (orders, customers, addresses);
 * catalog/products/pricing responses are untouched.
 */

const MASKED_PATHS = /\/(admin\/)?orders|\/customers|\/addresses/;

const PHONE_KEYS = new Set(['phone', 'phonenumber', 'mobile']);
const EMAIL_KEYS = new Set(['email']);
const NAME_KEYS = new Set(['firstname', 'lastname', 'displayname']);
const ADDRESS_KEYS = new Set([
  'streetaddress',
  'buildingname',
  'apartmentnumber',
  'postalcode',
  'shortaddresscode',
  'deliveryinstructions',
  'notes',
]);
const GEO_KEYS = new Set(['latitude', 'longitude']);

const maskEmail = (value: string): string => {
  const at = value.indexOf('@');
  if (at <= 0) return '•••';
  return `•••@${value.slice(at + 1)}`;
};

const maskName = (value: string): string => {
  const first = value.trim().charAt(0);
  return first ? `${first}.` : '•';
};

export const maskPayload = (node: unknown): unknown => {
  if (node instanceof Date) {
    return node;
  }
  if (Array.isArray(node)) {
    return node.map((item) => maskPayload(item));
  }
  if (node && typeof node === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      const k = key.toLowerCase();
      if (typeof value === 'string') {
        if (PHONE_KEYS.has(k)) out[key] = '+••• ••• •••';
        else if (EMAIL_KEYS.has(k)) out[key] = maskEmail(value);
        else if (NAME_KEYS.has(k)) out[key] = maskName(value);
        else if (ADDRESS_KEYS.has(k)) out[key] = '••••••';
        else out[key] = maskPayload(value);
      } else if (GEO_KEYS.has(k) && typeof value === 'number') {
        out[key] = 0;
      } else {
        out[key] = maskPayload(value);
      }
    }
    return out;
  }
  return node;
};

export const demoDataMasking = (req: Request, res: Response, next: NextFunction): void => {
  if (!isReadOnlyMode() || !MASKED_PATHS.test(req.path) || req.method === 'HEAD') {
    next();
    return;
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    try {
      return originalJson(maskPayload(body));
    } catch {
      // Never let masking break a response — fall back to the raw payload.
      return originalJson(body);
    }
  }) as Response['json'];

  next();
};
