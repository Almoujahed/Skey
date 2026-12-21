/**
 * Vercel serverless cold-start resilience tests.
 *
 * Reproduces 500 FUNCTION_INVOCATION_FAILED conditions (guard refusal or missing
 * JWT_SECRET during module evaluation, and process.exit inside uncaught error
 * handlers) without ever opening a real database connection.
 */

import http from 'http';
import crypto from 'crypto';

jest.setTimeout(60000);

const fp = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const PROD_LIKE_FP = fp('prod-like.internal:appdb');

const originalEnv = process.env;
let addedUncaught: NodeJS.UncaughtExceptionListener[] = [];
let addedRejection: NodeJS.UnhandledRejectionListener[] = [];

const snapshotListeners = () => {
  const uncaught = new Set(process.listeners('uncaughtException'));
  const rejection = new Set(process.listeners('unhandledRejection'));
  return () => {
    addedUncaught = process.listeners('uncaughtException').filter((l) => !uncaught.has(l)) as NodeJS.UncaughtExceptionListener[];
    addedRejection = process.listeners('unhandledRejection').filter((l) => !rejection.has(l)) as NodeJS.UnhandledRejectionListener[];
  };
};

const cleanupListeners = () => {
  for (const l of addedUncaught) process.removeListener('uncaughtException', l);
  for (const l of addedRejection) process.removeListener('unhandledRejection', l);
  addedUncaught = [];
  addedRejection = [];
};

beforeEach(() => {
  jest.resetModules();
  cleanupListeners();
  process.env = { ...originalEnv };
  process.env.JWT_SECRET = 'serverless-boot-test-secret';
  delete process.env.VERCEL;
  delete process.env.LOCAL_PG_CONFIRMED;
});

afterEach(() => {
  cleanupListeners();
});

afterAll(() => {
  process.env = originalEnv;
});

const listen = async (app: any): Promise<{ server: http.Server; baseUrl: string }> => {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
};

const close = (server: http.Server) => new Promise<void>((resolve) => server.close(() => resolve()));

describe('Vercel serverless boot resilience', () => {
  test('1. boots when DB guard refuses config in serverless; /health stays up and DB init fails closed as JSON', async () => {
    process.env.VERCEL = '1';
    process.env.NODE_ENV = 'preview';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = `postgres://user:pass@prod-like.internal:5432/appdb`;
    const mark = snapshotListeners();

    const dbModule = require('../src/config/database');
    mark();
    expect(dbModule.AppDataSource.options.synchronize).toBe(false);

    const app = require('../src/server').default;
    await expect(dbModule.initializeDatabase()).rejects.toThrow(/LOCAL_PG_CONFIRMED/);
    expect(dbModule.AppDataSource.isInitialized).toBe(false);

    const { server, baseUrl } = await listen(app);
    try {
      const res = await fetch(`${baseUrl}/health`);
      expect(res.status).toBe(200);
      const body: any = await res.json();
      expect(body.success).toBe(true);
    } finally {
      await close(server);
    }
  });

  test('2. known-production fingerprint in non-production serverless env does not crash module import', async () => {
    process.env.VERCEL = '1';
    process.env.NODE_ENV = 'development';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = 'postgres://user:pass@prod-like.internal:5432/appdb';
    const mod = require('../src/config/database');
    const prodFp = fp('prod-like.internal:appdb');
    expect(() =>
      mod.assertPgConnectionAllowed({
        nodeEnv: process.env.NODE_ENV,
        type: 'postgres',
        host: 'prod-like.internal',
        database: 'appdb',
        knownProductionFingerprints: [prodFp],
      })
    ).toThrow(/production database/);
  });

  test('3. local non-serverless process still throws at module load (fail-closed unchanged)', () => {
    process.env.NODE_ENV = 'development';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = 'postgres://user:pass@staging-like.local:5432/appdb';
    delete process.env.VERCEL;
    expect(() => require('../src/config/database')).toThrow(/LOCAL_PG_CONFIRMED/);
  });

  test('4. missing JWT_SECRET does not crash server import; token signing still fails closed', async () => {
    process.env.VERCEL = '1';
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_FILE = ':memory:';
    process.env.JWT_SECRET = ''; // dotenv does not override existing keys, even empty ones
    const mark = snapshotListeners();

    const app = require('../src/server').default;
    mark();
    const { generateTokenPair } = require('../src/utils/helpers');
    expect(() =>
      generateTokenPair({ userId: 'u1', email: 'a@b.c', roles: [], permissions: [] })
    ).toThrow('JWT_SECRET environment variable is required');

    const { server, baseUrl } = await listen(app);
    try {
      const res = await fetch(`${baseUrl}/health`);
      expect(res.status).toBe(200);
    } finally {
      await close(server);
    }
  });

  test('5. uncaught error handlers never call process.exit on Vercel, but still exit locally', () => {
    const exitSpy = jest.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
    const fakeLogger = { error: jest.fn(), info: jest.fn(), warn: jest.fn(), http: jest.fn(), debug: jest.fn() };
    jest.doMock('../src/config/logger', () => ({ __esModule: true, default: fakeLogger, logger: fakeLogger }));
    // Keep startServer() pending on initializeDatabase() so local-mode import
    // never reaches app.listen() and collides with a running dev server.
    jest.doMock('../src/config/database', () => ({
      initializeDatabase: () => new Promise(() => undefined),
      AppDataSource: { options: { type: 'sqlite' } },
    }));
    jest.doMock('../src/config/skeyDatabase', () => ({
      initializeSkeyDatabase: jest.fn().mockResolvedValue(null),
    }));
    try {
      process.env.VERCEL = '1';
      process.env.DB_TYPE = 'sqlite';
      process.env.DB_FILE = ':memory:';
      let mark = snapshotListeners();
      require('../src/server');
      mark();
      expect(addedUncaught.length).toBeGreaterThan(0);
      expect(addedRejection.length).toBeGreaterThan(0);
      for (const handler of addedUncaught) handler(new Error('background failure'), 'uncaughtException');
      for (const handler of addedRejection) handler(new Error('background rejection'), Promise.resolve());
      expect(exitSpy).not.toHaveBeenCalled();
      expect(fakeLogger.error).toHaveBeenCalledTimes(2);
      cleanupListeners();

      delete process.env.VERCEL;
      mark = snapshotListeners();
      jest.resetModules();
      require('../src/server');
      mark();
      for (const handler of addedUncaught) handler(new Error('fatal local failure'), 'uncaughtException');
      expect(exitSpy).toHaveBeenCalledWith(1);
    } finally {
      jest.dontMock('../src/config/logger');
      jest.dontMock('../src/config/database');
      jest.dontMock('../src/config/skeyDatabase');
      exitSpy.mockRestore();
    }
  });

  test('6. non-production fingerprint can be confirmed for staging-like targets', () => {
    process.env.NODE_ENV = 'production';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = 'postgres://user:pass@staging-like.local:5432/appdb';
    const mod = require('../src/config/database');
    expect(() =>
      mod.assertPgConnectionAllowed({
        nodeEnv: 'development',
        type: 'postgres',
        host: 'staging-like.local',
        database: 'appdb',
        confirmedFingerprint: fp('staging-like.local:appdb'),
      })
    ).not.toThrow();
    expect(PROD_LIKE_FP).toMatch(/^[0-9a-f]{64}$/);
  });
});
