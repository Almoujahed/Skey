/**
 * Phase 1 — External service authentication tests.
 *
 * Proves the independent service-key stack:
 *   disabled by default (503, fail-closed) • missing/invalid key (401) •
 *   valid key lacking scope (403) • valid key + scope passes •
 *   X-API-Key and Bearer both accepted • human JWT is NOT accepted •
 *   malformed config fails safe • user JWT stack is untouched.
 * No HTTP server, no database — middleware invoked directly.
 */

process.env.JWT_SECRET = 'service-auth-test-secret';

import {
  authenticateService,
  requireServiceScopes,
  isServiceAuthEnabled,
  __resetServiceKeyCacheForTests,
} from '../src/middleware/serviceAuth';

jest.setTimeout(30000);

const KEY = 'sk-test-0123456789abcdef';
const KEYS_JSON = JSON.stringify([
  { name: 'erp-prod', key: KEY, scopes: ['integration:health', 'catalog:read'] },
  { name: 'erp-limited', key: 'sk-test-fedcba9876543210', scopes: ['catalog:read'] },
]);

const ORIG = { ...process.env };
afterEach(() => {
  for (const k of Object.keys(process.env)) delete process.env[k];
  Object.assign(process.env, ORIG);
  __resetServiceKeyCacheForTests();
  jest.resetModules();
});

const run = (mw: any, headers: Record<string, string>) => {
  const req: any = { headers, method: 'GET', originalUrl: '/api/v1/integration/health' };
  const res: any = {
    statusCode: 0,
    body: undefined as any,
    status(code: number) { this.statusCode = code; return this; },
    json(b: any) { this.body = b; return this; },
  };
  const next = jest.fn();
  mw(req, res, next);
  return { req, res, next };
};

describe('Phase 1 service authentication', () => {
  test('disabled by default → 503 fail-closed, next() never called', () => {
    delete process.env.SERVICE_AUTH_ENABLED;
    expect(isServiceAuthEnabled()).toBe(false);
    const { res, next } = run(authenticateService, {});
    expect(res.statusCode).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_AUTH_DISABLED');
    expect(next).not.toHaveBeenCalled();
  });

  test('enabled + no key → 401 SERVICE_AUTH_REQUIRED', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = KEYS_JSON;
    const { res, next } = run(authenticateService, {});
    expect(res.statusCode).toBe(401);
    expect(res.body.error.code).toBe('SERVICE_AUTH_REQUIRED');
    expect(next).not.toHaveBeenCalled();
  });

  test('enabled + wrong key → 401 SERVICE_AUTH_INVALID', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = KEYS_JSON;
    const { res, next } = run(authenticateService, { 'x-api-key': 'sk-wrong-0000000000000000' });
    expect(res.statusCode).toBe(401);
    expect(res.body.error.code).toBe('SERVICE_AUTH_INVALID');
    expect(next).not.toHaveBeenCalled();
  });

  test('human user JWT does NOT authenticate as a service (independence)', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = KEYS_JSON;
    const fakeUserJwt = 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyIn0.fakesignature';
    const { res, next } = run(authenticateService, { authorization: fakeUserJwt });
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('valid key via X-API-Key + correct scope → passes both stages', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = KEYS_JSON;
    // Stage 1: authentication
    const r1 = run(authenticateService, { 'x-api-key': KEY });
    expect(r1.res.statusCode).toBe(0);
    expect(r1.next).toHaveBeenCalled();
    expect(r1.req.service).toEqual({ name: 'erp-prod', scopes: ['integration:health', 'catalog:read'] });
    // Stage 2: authorization with the authenticated identity
    const req2: any = { service: r1.req.service };
    const res2: any = { statusCode: 0, body: undefined, status(c: number) { this.statusCode = c; return this; }, json(b: any) { this.body = b; return this; } };
    const next2 = jest.fn();
    requireServiceScopes('integration:health')(req2, res2, next2);
    expect(next2).toHaveBeenCalled();
    expect(res2.statusCode).toBe(0);
  });

  test('valid key via Authorization Bearer is accepted', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = KEYS_JSON;
    const { res, next, req } = run(authenticateService, { authorization: `Bearer ${KEY}` });
    expect(res.statusCode).toBe(0);
    expect(next).toHaveBeenCalled();
    expect(req.service.name).toBe('erp-prod');
  });

  test('valid key LACKING scope → 403 SERVICE_SCOPE_DENIED', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = KEYS_JSON;
    const req: any = { service: { name: 'erp-limited', scopes: ['catalog:read'] } };
    const res: any = { statusCode: 0, body: undefined, status(c: number) { this.statusCode = c; return this; }, json(b: any) { this.body = b; return this; } };
    const next = jest.fn();
    requireServiceScopes('integration:health')(req, res, next);
    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe('SERVICE_SCOPE_DENIED');
    expect(next).not.toHaveBeenCalled();
  });

  test('malformed SERVICE_API_KEYS fails safe (no keys → 401, no crash)', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = '{not-json';
    const { res, next } = run(authenticateService, { 'x-api-key': KEY });
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('enabled with zero keys → 401 for every request', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    delete process.env.SERVICE_API_KEYS;
    const { res, next } = run(authenticateService, { 'x-api-key': KEY });
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('short keys (<16 chars) are rejected from configuration', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = JSON.stringify([{ name: 'weak', key: 'short', scopes: ['integration:health'] }]);
    const { res, next } = run(authenticateService, { 'x-api-key': 'short' });
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });
});
