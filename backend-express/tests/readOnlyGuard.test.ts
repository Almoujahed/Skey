/**
 * readOnlyGuard — comprehensive middleware tests.
 *
 * Covers: allowlisted mutating endpoints pass, every known write category is
 * rejected with 403 READ_ONLY_MODE when API_READ_ONLY=true, GET/OPTIONS/HEAD
 * always pass, unknown POSTs fail closed, and the guard is fully inert when
 * the variable is absent or not exactly 'true' (production behavior).
 */

process.env.API_PREFIX = '/api/v1';

import express from 'express';
import http from 'http';
import { readOnlyGuard } from '../src/middleware/readOnlyGuard';

jest.setTimeout(60000);

const ALLOWED: Array<[string, string]> = [
  ['POST', '/api/v1/auth/login'],
  ['POST', '/api/v1/auth/logout'],
  ['POST', '/api/v1/warehouses'],
  ['POST', '/api/v1/warehouses/some-id'],
  ['POST', '/api/v1/warehouses/some-id/stock'],
  ['POST', '/api/v1/groups'],
  ['POST', '/api/v1/categories'],
  ['POST', '/api/v1/coupons/quote'],
  ['PATCH', '/api/v1/notifications/1/read'],
  ['PATCH', '/api/v1/notifications/read-all'],
  ['POST', '/api/v1/admin/orders'],
  ['POST', '/api/v1/admin/customers'],
  ['POST', '/api/v1/admin/merchants'],
  ['POST', '/api/v1/addresses'],
  ['POST', '/api/v1/orders'],
  ['POST', '/api/v1/auth/me/avatar'],
  ['DELETE', '/api/v1/auth/me/avatar'],
  ['POST', '/api/v1/products'],
  ['PUT', '/api/v1/products/1'],
  ['DELETE', '/api/v1/products/1'],
  ['POST', '/api/v1/admin/products/1/images'],
  ['POST', '/api/v1/images/upload'],
];

const BLOCKED: Array<[string, string]> = [
  // auth surface beyond the session minimum
  ['POST', '/api/v1/auth/register'],
  ['POST', '/api/v1/auth/refresh'],
  ['POST', '/api/v1/auth/forgot-password'],
  ['POST', '/api/v1/auth/reset-password'],
  // customer writes
  ['PATCH', '/api/v1/orders/some-id/cancel'],
  ['POST', '/api/v1/cart'],
  ['PATCH', '/api/v1/cart/items/1'],
  ['DELETE', '/api/v1/cart/items/1'],
  ['PATCH', '/api/v1/addresses/1'],
  ['DELETE', '/api/v1/addresses/1'],
  // admin writes
  ['PATCH', '/api/v1/admin/orders/some-id/status'],
  ['DELETE', '/api/v1/admin/orders/some-id'],
  ['POST', '/api/v1/admin/products'],
  ['PUT', '/api/v1/admin/products/1'],
  ['DELETE', '/api/v1/admin/products/1'],
  ['POST', '/api/v1/admin/products/bulk-price-update'],
  ['POST', '/api/v1/admin/products/bulk-stock-update'],
  ['POST', '/api/v1/admin/categories'],
  ['PUT', '/api/v1/admin/categories/1'],
  ['POST', '/api/v1/admin/coupons'],
  ['PATCH', '/api/v1/admin/coupons/1'],
  ['PUT', '/api/v1/admin/coupons/exchange-rates'],
  ['POST', '/api/v1/admin/sync/upsert'],
  // catalog/product mutations mounted at the API root
  ['POST', '/api/v1/products/1/reviews'],
  // payments & external surfaces
  ['POST', '/api/v1/payments/bank-transfer/submit'],
  ['POST', '/api/v1/payments/webhooks/stripe'],
  ['POST', '/api/v1/admin/payments/collect-cash'],
  ['POST', '/api/v1/admin/payments/some-id/approve'],
  ['POST', '/api/v1/admin/payments/some-id/reject'],
  ['POST', '/api/v1/wp-json/onyx/v1/products'],
  ['POST', '/api/v1/integration/anything'],
  ['DELETE', '/api/v1/images/1'],
  // unknown mutating route — fail closed
  ['POST', '/api/v1/some/future/write-endpoint'],
];

const READ_METHODS: Array<[string, string]> = [
  ['GET', '/api/v1/products'],
  ['GET', '/api/v1/admin/orders'],
  ['GET', '/api/v1/admin/orders/status-counts'],
  ['GET', '/api/v1/admin/dashboard/summary'],
  ['GET', '/api/v1/notifications'],
  ['GET', '/api/v1/warehouses'],
  ['GET', '/api/v1/auth/me'],
  ['HEAD', '/api/v1/products'],
  ['OPTIONS', '/api/v1/orders'],
];

const app = express();
app.use('/api/v1', readOnlyGuard);
app.use('/api/v1', (_req, res) => res.status(200).json({ reached: true }));

let server: http.Server;
let baseUrl = '';

const call = async (method: string, path: string) => {
  const res = await fetch(`${baseUrl}${path}`, { method });
  const body: any = await res.json().catch(() => ({}));
  return { status: res.status, body };
};

beforeAll(async () => {
  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

const expectStatus = (actual: number, wanted: number, label: string) => {
  if (actual !== wanted) throw new Error(`${label}: expected HTTP ${wanted}, got ${actual}`);
};

describe('readOnlyGuard with API_READ_ONLY=true', () => {
  beforeEach(() => {
    process.env.API_READ_ONLY = 'true';
  });
  afterEach(() => {
    delete process.env.API_READ_ONLY;
  });

  it('allows every allowlisted mutating endpoint through', async () => {
    for (const [method, path] of ALLOWED) {
      const { status, body } = await call(method, path);
      expectStatus(status, 200, `${method} ${path}`);
      expect(body.reached).toBe(true);
    }
  });

  it('rejects every write endpoint with 403 READ_ONLY_MODE', async () => {
    for (const [method, path] of BLOCKED) {
      const { status, body } = await call(method, path);
      expectStatus(status, 403, `${method} ${path}`);
      expect(body.error?.code).toBe('READ_ONLY_MODE');
    }
  });

  it('never blocks read methods', async () => {
    for (const [method, path] of READ_METHODS) {
      const { status } = await call(method, path);
      expectStatus(status, 200, `${method} ${path}`);
    }
  });

  it('handles URL prefixes and trailing slashes sensibly', async () => {
    expect((await call('POST', '/api/v1/auth/login/')).status).toBe(403); // not allowlisted (exact match)
    expect((await call('POST', '/api/v1/coupons/quote/extra')).status).toBe(403);
  });
});

describe('readOnlyGuard inertness (production behavior)', () => {
  it('passes everything through when the variable is absent', async () => {
    delete process.env.API_READ_ONLY;
    for (const [method, path] of BLOCKED.slice(0, 12)) {
      const { status } = await call(method, path);
      expect(status).toBe(200);
    }
  });

  it('passes everything through when the variable is not exactly "true"', async () => {
    for (const value of ['false', '1', 'TRUE', 'yes']) {
      process.env.API_READ_ONLY = value;
      const { status } = await call('POST', '/api/v1/orders');
      expectStatus(status, 200, `API_READ_ONLY=${value}`);
    }
    delete process.env.API_READ_ONLY;
  });

  it('flips behavior immediately when the variable toggles at runtime', async () => {
    process.env.API_READ_ONLY = 'true';
    expect((await call('POST', '/api/v1/cart')).status).toBe(403);
    process.env.API_READ_ONLY = 'false';
    expect((await call('POST', '/api/v1/cart')).status).toBe(200);
    delete process.env.API_READ_ONLY;
  });
});
