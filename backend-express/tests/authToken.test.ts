/**
 * Tests for JWT verification hardening (utils/helpers verifyToken and
 * verifyRefreshToken).
 *
 * Pure unit tests: tokens are signed and verified with a test-only secret,
 * no DataSource connection is required and no store data is touched.
 *
 * Invariants under test:
 *  - A correctly signed, unexpired token verifies and carries its payload.
 *  - An expired token is rejected (TokenExpiredError).
 *  - A token signed with a different secret is rejected.
 *  - A token with a tampered payload is rejected.
 *  - An access token is rejected by verifyRefreshToken (type check).
 */

const originalEnv = process.env;
const TEST_SECRET = 'jest-token-test-secret-not-for-production';

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv, JWT_SECRET: TEST_SECRET };
});

afterAll(() => {
  process.env = originalEnv;
});

function loadHelpers() {
  jest.resetModules();
  return require('../src/utils/helpers');
}

const basePayload = {
  userId: '00000000-0000-4000-8000-000000000001',
  email: 'user@example.com',
  roles: ['customer'],
  permissions: [],
};

describe('verifyToken', () => {
  test('accepts a correctly signed, unexpired token', () => {
    const { generateTokenPair, verifyToken } = loadHelpers();
    const { accessToken } = generateTokenPair(basePayload);
    const decoded = verifyToken(accessToken);
    expect(decoded.userId).toBe(basePayload.userId);
    expect(decoded.email).toBe(basePayload.email);
  });

  test('rejects an expired token with TokenExpiredError', () => {
    const { verifyToken } = loadHelpers();
    const jwt = require('jsonwebtoken');
    const expired = jwt.sign({ ...basePayload, exp: Math.floor(Date.now() / 1000) - 60 }, TEST_SECRET, {
      issuer: process.env.JWT_ISSUER || 'skeystore',
      audience: process.env.JWT_AUDIENCE || 'skeystore-users',
    });
    expect(() => verifyToken(expired)).toThrow(expect.objectContaining({ name: 'TokenExpiredError' }));
  });

  test('rejects a token signed with a different secret', () => {
    const { verifyToken } = loadHelpers();
    const jwt = require('jsonwebtoken');
    const forged = jwt.sign(basePayload, 'attacker-secret', {
      issuer: process.env.JWT_ISSUER || 'skeystore',
      audience: process.env.JWT_AUDIENCE || 'skeystore-users',
    });
    expect(() => verifyToken(forged)).toThrow(expect.objectContaining({ name: 'JsonWebTokenError' }));
  });

  test('rejects a tampered token payload', () => {
    const { generateTokenPair, verifyToken } = loadHelpers();
    const { accessToken } = generateTokenPair(basePayload);
    const [header, , signature] = accessToken.split('.');
    const tamperedPayload = Buffer.from(
      JSON.stringify({ ...basePayload, userId: '00000000-0000-4000-8000-00000000ffff', roles: ['admin'] })
    ).toString('base64url');
    const tampered = `${header}.${tamperedPayload}.${signature}`;
    expect(() => verifyToken(tampered)).toThrow(expect.objectContaining({ name: 'JsonWebTokenError' }));
  });
});

describe('verifyRefreshToken', () => {
  test('accepts a real refresh token', () => {
    const { generateTokenPair, verifyRefreshToken } = loadHelpers();
    const { refreshToken } = generateTokenPair(basePayload);
    expect(verifyRefreshToken(refreshToken).userId).toBe(basePayload.userId);
  });

  test('rejects an access token used as a refresh token', () => {
    const { generateTokenPair, verifyRefreshToken } = loadHelpers();
    const { accessToken } = generateTokenPair(basePayload);
    expect(() => verifyRefreshToken(accessToken)).toThrow('Invalid token type');
  });
});
export {};
