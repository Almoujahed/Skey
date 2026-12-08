-- M2: Payment System (Ledger + Audit + Idempotency) - v2
-- Pre-production gate fixes F1-F4:
--   F1/F2: uuid primary keys with gen_random_uuid() defaults (PostgreSQL 13+
--          built-in; Neon runs PG 14+) - TypeORM @PrimaryGeneratedColumn('uuid')
--          never sends the value, the database must generate it.
--   F1:    FK columns typed uuid to match orders(id) and payments(id) exactly
--          (PostgreSQL rejects mixed-type foreign keys at creation time).
--   F3:    created_at/updated_at NOT NULL DEFAULT now() - raw inserts that omit
--          them must not fail.
--   F4:    idempotency_keys carries its own uuid PK (TypeORM entity expects an
--          `id` column) + UNIQUE(user_id, key) so a raced duplicate POST /orders
--          hits the constraint and receives the original order instead of a
--          second charge.
--
-- PRESENTED FOR REVIEW - executed on production ONLY after explicit approval.
-- Local SQLite dev: schema managed by TypeORM synchronize (matching entities).
-- Production (PostgreSQL/Neon): run AFTER the fix commit, BEFORE deploying
-- code that writes to these tables. Additive only - no existing data touched.
-- Mirrors the PAYMENT_SYSTEM_DDL block in src/config/database.ts exactly
-- (that block is gated by PAYMENT_SCHEMA_SELF_HEAL, default OFF).

BEGIN;

-- 1) Unified payment ledger - one row per payment attempt.
CREATE TABLE IF NOT EXISTS payments (
  "id"              uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "order_id"        uuid NOT NULL REFERENCES orders ("id"),
  "method"          varchar(30)  NOT NULL,               -- cod | bank_transfer | card | wallet
  "status"          varchar(20)  NOT NULL DEFAULT 'pending',
  -- pending | processing | under_review | paid | rejected | failed | cancelled | refunded
  -- varchar is runtime-compatible with the entity's synchronize-created enum
  -- on PostgreSQL (node-pg reads/writes both as text) - see gate report F7.
  "amount"          decimal(10,2) NOT NULL,
  "currency"        varchar(8)   NOT NULL DEFAULT 'YER',
  "reference_code"  varchar(40)  NULL,                    -- human-facing unique reference (bank transfer)
  "provider"        varchar(30)  NULL,                    -- meps | omno | ...
  "provider_ref"    varchar(120) NULL,
  "idempotency_key" varchar(120) NULL,
  "failure_reason"  text NULL,
  "verified_by"     uuid NULL,                           -- collector / approving admin user id
  "verified_at"     timestamptz NULL,
  "status_history"  text NULL,                            -- JSON audit snapshot on the row
  "metadata"        text NULL,                            -- JSON: bank details, receipts, webhook payloads
  "created_at"      timestamp NOT NULL DEFAULT now(),
  "updated_at"      timestamp NOT NULL DEFAULT now(),
  "deleted_at"      timestamp NULL
);
CREATE INDEX IF NOT EXISTS idx_payments_order   ON payments ("order_id");
CREATE INDEX IF NOT EXISTS idx_payments_status  ON payments ("status");
CREATE INDEX IF NOT EXISTS idx_payments_method  ON payments ("method");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_ref         ON payments ("reference_code");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_idempotency ON payments ("idempotency_key");

-- 2) Unified audit log - every financial operation, immutable (INSERT-only).
CREATE TABLE IF NOT EXISTS payment_audit (
  "id"          uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "payment_id"  uuid NOT NULL REFERENCES payments ("id"),
  "action"      varchar(40) NOT NULL,     -- created|collected|submitted|approved|rejected|webhook|transition|duplicate_ignored
  "from_status" varchar(20) NULL,
  "to_status"   varchar(20) NULL,
  "actor_id"    uuid NULL,                -- user id (collector/admin) or NULL
  "actor_type"  varchar(20) NOT NULL,     -- user | system | webhook
  "amount"      decimal(10,2) NULL,
  "note"        text NULL,
  "created_at"  timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payment_audit_payment ON payment_audit ("payment_id");
CREATE INDEX IF NOT EXISTS idx_payment_audit_created ON payment_audit ("created_at");

-- 3) Order idempotency keys - safe retries of POST /orders.
-- Composite UNIQUE(user_id, key): the key is scoped to the user; a raced
-- duplicate hits the constraint and orderService returns the original order.
CREATE TABLE IF NOT EXISTS idempotency_keys (
  "id"           uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "key"          varchar(128) NOT NULL,
  "user_id"      uuid NOT NULL,
  "request_hash" varchar(64) NOT NULL,
  "order_id"     uuid NOT NULL REFERENCES orders ("id"),
  "created_at"   timestamp NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_idem_user_key ON idempotency_keys ("user_id", "key");
CREATE INDEX        IF NOT EXISTS idx_idem_user    ON idempotency_keys ("user_id");

COMMIT;

-- -- Verification (expected results noted) ----------------------------------
-- SELECT column_name, udt_name, column_default FROM information_schema.columns
--   WHERE table_name IN ('payments','payment_audit','idempotency_keys')
--   AND column_name IN ('id','order_id','created_at');   -- uuid/gen_random_uuid()/now() everywhere
-- SELECT COUNT(*) FROM orders;          -- UNCHANGED vs pre-migration count
-- SELECT indexname FROM pg_indexes WHERE tablename='payments';                -- 6 rows
-- SELECT indexname FROM pg_indexes WHERE tablename='idempotency_keys';        -- 2 rows

-- -- Rollback (only if the deployment is reverted) ---------------------------
-- BEGIN;
--   DROP TABLE IF EXISTS idempotency_keys;
--   DROP TABLE IF EXISTS payment_audit;
--   DROP TABLE IF EXISTS payments;
-- COMMIT;
