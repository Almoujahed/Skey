/**
 * CORS origin policy tests — ensures the backend-hosted SPA on
 * https://skey-store-backend.vercel.app can log in (same-origin), while
 * unknown origins are denied with 403 CORS_ORIGIN_DENIED instead of 500.
 */

process.env.JWT_SECRET = 'cors-policy-test-secret';

import { isAllowedCorsOrigin, corsOptions } from '../src/middleware/common';

describe('CORS origin policy', () => {
  const env = {
    CORS_ORIGIN: 'https://skey-store-frontend.vercel.app, http://localhost:3000',
    APP_URL: 'https://skey-store-backend.vercel.app',
    PORT: '3001',
  };

  test('allows same-origin requests from the backend domain', () => {
    expect(isAllowedCorsOrigin('https://skey-store-backend.vercel.app', 'skey-store-backend.vercel.app', env)).toBe(true);
  });

  test('allows configured frontend origin and APP_URL origin', () => {
    expect(isAllowedCorsOrigin('https://skey-store-frontend.vercel.app', 'skey-store-backend.vercel.app', env)).toBe(true);
    expect(isAllowedCorsOrigin('https://skey-store-backend.vercel.app', 'other-host.internal', env)).toBe(true);
  });

  test('allows non-browser requests without Origin header', () => {
    expect(isAllowedCorsOrigin(undefined, 'skey-store-backend.vercel.app', env)).toBe(true);
  });

  test('allows local dev origins', () => {
    expect(isAllowedCorsOrigin('http://localhost:3000', 'localhost:3001', env)).toBe(true);
    expect(isAllowedCorsOrigin('http://localhost:3001', 'localhost:3001', env)).toBe(true);
  });

  test('denies unknown origins', () => {
    expect(isAllowedCorsOrigin('https://evil.example.com', 'skey-store-backend.vercel.app', env)).toBe(false);
  });

  test('middleware returns 403 CORS_ORIGIN_DENIED (never 500) for disallowed origins', (done) => {
    const req: any = { headers: { origin: 'https://evil.example.com', host: 'skey-store-backend.vercel.app' }, method: 'POST', path: '/api/v1/auth/login' };
    (corsOptions as any)(req, {} as any, (err: any) => {
      expect(err).toBeDefined();
      expect(err.statusCode).toBe(403);
      expect(err.code).toBe('CORS_ORIGIN_DENIED');
      done();
    });
  });
});
export {};
