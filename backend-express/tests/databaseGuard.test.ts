/**
 * Phase 1A — fail-closed production database guard tests.
 *
 * Covers the seven mandated behaviors using string-level inspection only:
 * no real PostgreSQL connection is ever opened (the guard runs before any
 * connection is created), and the known Production target is represented by
 * its SHA-256 fingerprint only — never by hostname/URL/credentials.
 */

import crypto from 'crypto';

jest.setTimeout(60000);

process.env.JWT_SECRET = 'phase1a-guard-test-secret';

const fp = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

const loadDbModule = () => {
  jest.resetModules();
  return require('../src/config/database');
};

describe('Phase 1A database guard', () => {
  const ORIG = { ...process.env };
  const restoreEnv = () => {
    for (const k of Object.keys(process.env)) delete process.env[k];
    Object.assign(process.env, ORIG);
  };
  afterAll(restoreEnv);

  const baseDevPg = (host: string, db: string) => {
    process.env.NODE_ENV = 'development';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = `postgres://user:pass@${host}:5432/${db}`;
    delete process.env.LOCAL_PG_CONFIRMED;
  };

  test('1. local SQLite Development succeeds (default path)', () => {
    process.env.NODE_ENV = 'development';
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_FILE = ':memory:';
    delete process.env.DATABASE_URL;
    delete process.env.LOCAL_PG_CONFIRMED;
    const { AppDataSource } = loadDbModule();
    expect(AppDataSource.options.type).toBe('sqlite');
  });

  test('2. local Development refused for a known-Production fingerprint — unconditionally', () => {
    const mod = loadDbModule();
    expect(mod.KNOWN_PRODUCTION_FINGERPRINTS).toHaveLength(2);
    for (const f of mod.KNOWN_PRODUCTION_FINGERPRINTS) expect(f).toMatch(/^[0-9a-f]{64}$/);
    // Mechanism proof via injected list (no real Production host ever used):
    const evil = fp('shadow-host:shadowdb');
    expect(() =>
      mod.assertPgConnectionAllowed({
        nodeEnv: 'development', type: 'postgres', host: 'shadow-host', database: 'shadowdb',
        knownProductionFingerprints: [evil],
      })
    ).toThrow(/production database/);
    // Confirmation token does NOT unlock a known-Production target:
    expect(() =>
      mod.assertPgConnectionAllowed({
        nodeEnv: 'development', type: 'postgres', host: 'shadow-host', database: 'shadowdb',
        confirmedFingerprint: evil, knownProductionFingerprints: [evil],
      })
    ).toThrow(/production database/);
    // Production runtime context remains allowed for the same target:
    expect(() =>
      mod.assertPgConnectionAllowed({
        nodeEnv: 'production', type: 'postgres', host: 'shadow-host', database: 'shadowdb',
        knownProductionFingerprints: [evil],
      })
    ).not.toThrow();
  });

  test('3. changing DB_TYPE alone cannot bypass — module load refuses without paired confirmation', () => {
    baseDevPg('staging-like.local', 'appdb');
    expect(() => loadDbModule()).toThrow(/LOCAL_PG_CONFIRMED/);
    // wrong confirmation value still refuses:
    process.env.LOCAL_PG_CONFIRMED = fp('something-else:otherdb');
    expect(() => loadDbModule()).toThrow(/LOCAL_PG_CONFIRMED/);
  });

  test('4. shell-style preset env cannot silently bypass — only the exact paired fingerprint unlocks a non-prod target', () => {
    // Simulate exported shell env: every relevant var pre-set before module load.
    baseDevPg('staging-like.local', 'appdb');
    expect(() => loadDbModule()).toThrow(/LOCAL_PG_CONFIRMED/);
    // Exact paired fingerprint unlocks (scoped to this target only):
    process.env.LOCAL_PG_CONFIRMED = fp('staging-like.local:appdb');
    const { AppDataSource } = loadDbModule();
    expect(AppDataSource.options.type).toBe('postgres');
    // ...and the same token does not unlock a different target:
    process.env.DATABASE_URL = 'postgres://user:pass@another.local:5432/otherdb';
    expect(() => loadDbModule()).toThrow(/LOCAL_PG_CONFIRMED/);
  });

  test('5. PostgreSQL staging configuration remains supported (production context)', () => {
    process.env.NODE_ENV = 'production';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = 'postgres://user:pass@staging-db.internal:5432/staging';
    delete process.env.LOCAL_PG_CONFIRMED;
    const { AppDataSource } = loadDbModule();
    expect(AppDataSource.options.type).toBe('postgres');
  });

  test('6. Production synchronize is always false', () => {
    process.env.NODE_ENV = 'production';
    process.env.DB_TYPE = 'postgres';
    process.env.DATABASE_URL = 'postgres://user:pass@staging-db.internal:5432/staging';
    const { AppDataSource } = loadDbModule();
    expect(AppDataSource.options.synchronize).toBe(false);
  });

  test('7. payment schema self-heal remains disabled by default', () => {
    delete process.env.PAYMENT_SCHEMA_SELF_HEAL;
    expect(loadDbModule().paymentSelfHealEnabled()).toBe(false);
    for (const v of ['', '1', 'yes', 'TRUE', 'True', 'false']) {
      process.env.PAYMENT_SCHEMA_SELF_HEAL = v;
      expect(loadDbModule().paymentSelfHealEnabled()).toBe(false);
    }
    process.env.PAYMENT_SCHEMA_SELF_HEAL = 'true';
    expect(loadDbModule().paymentSelfHealEnabled()).toBe(true);
    delete process.env.PAYMENT_SCHEMA_SELF_HEAL;
  });
});
