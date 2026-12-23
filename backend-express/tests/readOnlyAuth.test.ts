/**
 * Read-only authentication — proves the login/logout path performs ZERO
 * database writes when API_READ_ONLY=true, while behaving exactly as before
 * when the flag is absent (production behavior).
 *
 * Writes observed in the normal path (both must be skipped in read-only):
 *   1) users.lastLoginAt stamp        (login)
 *   2) refresh_tokens row insert      (login)
 *   3) refresh_tokens revoke update   (logout)
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'read-only-auth-test-secret';
process.env.SKEY_ENABLED = 'false';

const { AppDataSource } = require('../src/config/database');
const { User } = require('../src/models/User');
const { RefreshToken } = require('../src/models/RefreshToken');
const { authService } = require('../src/services/business/authService');

jest.setTimeout(60000);

const userRepo = () => AppDataSource.getRepository(User);
const refreshRepo = () => AppDataSource.getRepository(RefreshToken);

beforeAll(async () => {
  await AppDataSource.initialize();
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('auth login/logout in read-only demo mode', () => {
  it('normal mode (flag absent): login persists refresh token + lastLoginAt', async () => {
    delete process.env.API_READ_ONLY;
    const reg = await authService.register({
      email: 'normal-mode@example.com',
      password: 'Password123',
      firstName: 'Normal',
      lastName: 'Mode',
    });
    expect(await refreshRepo().count()).toBe(1);

    await authService.login('normal-mode@example.com', 'Password123');
    expect(await refreshRepo().count()).toBe(2);

    const user = await userRepo().findOne({ where: { email: 'normal-mode@example.com' } });
    expect(user?.lastLoginAt).toBeTruthy();

    await authService.logout(reg.refreshToken);
    const { hashToken } = require('../src/utils/helpers');
    const stored = await refreshRepo().findOne({ where: { tokenHash: hashToken(reg.refreshToken) } });
    expect(stored?.revokedAt ?? null).not.toBeNull();
  });

  it('read-only mode: login issues valid tokens with ZERO database writes', async () => {
    // Setup write happens in normal mode; the guard (not the service) blocks
    // register on the demo deployment.
    delete process.env.API_READ_ONLY;
    await authService.register({
      email: 'readonly-mode@example.com',
      password: 'Password123',
      firstName: 'Read',
      lastName: 'Only',
    });

    process.env.API_READ_ONLY = 'true';
    const tokensBefore = await refreshRepo().count();

    const result = await authService.login('readonly-mode@example.com', 'Password123');
    expect(result.token).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.user.email).toBe('readonly-mode@example.com');

    // The core assertions: login persisted nothing.
    expect(await refreshRepo().count()).toBe(tokensBefore);
    const user = await userRepo().findOne({ where: { email: 'readonly-mode@example.com' } });
    expect(user?.lastLoginAt ?? null).toBeNull();

    // logout must not throw and must not write either.
    await expect(authService.logout(result.refreshToken)).resolves.toBeUndefined();
    expect(await refreshRepo().count()).toBe(tokensBefore);

    delete process.env.API_READ_ONLY;
  });

  it('JWT issued in read-only mode verifies normally (security unchanged)', async () => {
    process.env.API_READ_ONLY = 'true';
    const { verifyToken } = require('../src/utils/helpers');
    const result = await authService.login('readonly-mode@example.com', 'Password123');
    const payload = verifyToken(result.token);
    expect(payload.userId).toBeTruthy();
    expect(payload.email).toBe('readonly-mode@example.com');
    delete process.env.API_READ_ONLY;
  });

  it('toggling the flag flips persistence behavior on the same process', async () => {
    await authService.register({
      email: 'toggle@example.com',
      password: 'Password123',
      firstName: 'Tog',
      lastName: 'Gle',
    });

    process.env.API_READ_ONLY = 'true';
    const before = await refreshRepo().count();
    await authService.login('toggle@example.com', 'Password123');
    expect(await refreshRepo().count()).toBe(before);

    delete process.env.API_READ_ONLY;
    await authService.login('toggle@example.com', 'Password123');
    expect(await refreshRepo().count()).toBe(before + 1);
  });
});
