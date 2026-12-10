import crypto from 'crypto';

/**
 * Phase 1 — External service authentication (service-to-service).
 *
 * Independent of the human JWT stack: service keys are configured ONLY via
 * environment variables, the mechanism is DISABLED by default, and while
 * disabled every protected route fails closed with 503. No database is
 * involved, no existing route is altered, and keys are compared through
 * SHA-256 digests with timingSafeEqual (never logged, never echoed).
 *
 * Configuration:
 *   SERVICE_AUTH_ENABLED=true
 *   SERVICE_API_KEYS=[{"name":"erp-prod","key":"<long-random-secret>",
 *                      "scopes":["integration:health","catalog:read"]}]
 *
 * Clients authenticate with either:
 *   X-API-Key: <key>            or            Authorization: Bearer <key>
 */

export interface ServiceIdentity {
  name: string;
  scopes: string[];
}

interface ServiceKeyConfig {
  name: string;
  keyDigest: Buffer;
  scopes: string[];
}

export const isServiceAuthEnabled = (): boolean => process.env.SERVICE_AUTH_ENABLED === 'true';

let warnedInvalidConfig = false;

const parseKeys = (): ServiceKeyConfig[] => {
  const raw = process.env.SERVICE_API_KEYS;
  if (!raw || !raw.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    if (!warnedInvalidConfig) {
      warnedInvalidConfig = true;
      console.error('🚨 SERVICE_API_KEYS is not valid JSON — treating as zero configured service keys.');
    }
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const digest = (s: string) => crypto.createHash('sha256').update(s, 'utf8').digest();
  const keys: ServiceKeyConfig[] = [];
  for (const entry of parsed as Array<Record<string, unknown>>) {
    if (
      entry &&
      typeof entry.name === 'string' &&
      entry.name.length > 0 &&
      typeof entry.key === 'string' &&
      entry.key.length >= 16 &&
      Array.isArray(entry.scopes) &&
      entry.scopes.every((s) => typeof s === 'string')
    ) {
      keys.push({ name: entry.name, keyDigest: digest(entry.key), scopes: entry.scopes as string[] });
    }
  }
  return keys;
};

let cachedKeys: ServiceKeyConfig[] | null = null;
const serviceKeys = (): ServiceKeyConfig[] => {
  if (cachedKeys === null) cachedKeys = parseKeys();
  return cachedKeys;
};
/** Test hook: env changes between assertions must reset the cache. */
export const __resetServiceKeyCacheForTests = (): void => {
  cachedKeys = null;
};

const presentedKey = (req: { headers: Record<string, unknown> }): string | undefined => {
  const fromHeader = req.headers['x-api-key'];
  if (typeof fromHeader === 'string' && fromHeader.length > 0) return fromHeader;
  const auth = req.headers.authorization ?? req.headers.Authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) return auth.slice('Bearer '.length).trim();
  return undefined;
};

const deny = (res: any, status: number, code: string, message: string): void => {
  res.status(status).json({ success: false, error: { code, message } });
};

/** Authentication stage: identifies the calling service or fails closed. */
export const authenticateService = (req: any, res: any, next: any): void => {
  if (!isServiceAuthEnabled()) {
    deny(res, 503, 'SERVICE_AUTH_DISABLED', 'External service authentication is disabled.');
    return;
  }
  const key = presentedKey(req);
  if (!key) {
    deny(res, 401, 'SERVICE_AUTH_REQUIRED', 'A service API key is required (X-API-Key or Bearer).');
    return;
  }
  const presentedDigest = crypto.createHash('sha256').update(key, 'utf8').digest();
  const match = serviceKeys().find((k) => crypto.timingSafeEqual(presentedDigest, k.keyDigest));
  if (!match) {
    deny(res, 401, 'SERVICE_AUTH_INVALID', 'The presented service API key is invalid.');
    return;
  }
  const identity: ServiceIdentity = { name: match.name, scopes: match.scopes };
  req.service = identity;
  console.log(`🔑 Service authenticated: ${match.name} (${req.method} ${req.originalUrl ?? req.url})`);
  next();
};

/**
 * Authorization stage: requires ALL listed scopes on the authenticated
 * service identity. Mount AFTER authenticateService.
 */
export const requireServiceScopes = (...required: string[]) => (req: any, res: any, next: any): void => {
  const identity = req.service as ServiceIdentity | undefined;
  if (!identity) {
    deny(res, 401, 'SERVICE_AUTH_REQUIRED', 'Service authentication must run before scope checks.');
    return;
  }
  const missing = required.filter((s) => !identity.scopes.includes(s));
  if (missing.length > 0) {
    deny(res, 403, 'SERVICE_SCOPE_DENIED', `Missing required scope(s): ${missing.join(', ')}`);
    return;
  }
  next();
};
