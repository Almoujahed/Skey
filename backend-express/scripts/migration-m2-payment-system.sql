-- M2: Payment System (Ledger + Audit + Idempotency)
-- PRESENTED FOR REVIEW — NOT executed on production by the engineer.
-- Local SQLite dev: created automatically via TypeORM synchronize.
-- Production (PostgreSQL/Neon): run after approval, BEFORE deploying code
-- that writes to these tables. Additive only — no existing data touched.
-- Matches src/config/database.ts self-heal DDL exactly.

BEGIN;

-- 1) Unified payment ledger — one row per payment attempt.
CREATE TABLE IF NOT EXISTS payments (
  "id"              varchar PRIMARY KEY NOT NULL,
  "order_id"        varchar NOT NULL REFERENCES orders ("id"),
  "method"          varchar(30)  NOT NULL,               -- cod | bank_transfer | card | wallet
  "status"          varchar(20)  NOT NULL DEFAULT 'pending',
  -- pending | processing | under_review | paid | rejected | failed | cancelled | refunded
  "amount"          decimal(10,2) NOT NULL,
  "currency"        varchar(8)   NOT NULL DEFAULT 'YER',
  "reference_code"  varchar(40)  NULL,                    -- human-facing unique reference (bank transfer)
  "provider"        varchar(30)  NULL,                    -- meps | omno | ...
  "provider_ref"    varchar(120) NULL,
  "idempotency_key" varchar(120) NULL,
  "failure_reason"  text NULL,
  "verified_by"     varchar NULL,                         -- collector / approving admin user id
  "verified_at"     timestamp NULL,
  "status_history"  text NULL,                            -- JSON audit snapshot on the row
  "metadata"        text NULL,                            -- JSON: bank details, receipts, webhook payloads
  "created_at"      timestamp NOT NULL,
  "updated_at"      timestamp NOT NULL,
  "deleted_at"      timestamp NULL
);
CREATE INDEX IF NOT EXISTS idx_payments_order   ON payments ("order_id");
CREATE INDEX IF NOT EXISTS idx_payments_status  ON payments ("status");
CREATE INDEX IF NOT EXISTS idx_payments_method  ON payments ("method");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_ref         ON payments ("reference_code");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_idempotency ON payments ("idempotency_key");

-- 2) Unified audit log — every financial operation, immutable.
CREATE TABLE IF NOT EXISTS payment_audit (
  "id"          varchar PRIMARY KEY NOT NULL,
  "payment_id"  varchar NOT NULL REFERENCES payments ("id"),
  "action"      varchar(40) NOT NULL,     -- created|collected|submitted|approved|rejected|webhook|transition|duplicate_ignored
  "from_status" varchar(20) NULL,
  "to_status"   varchar(20) NULL,
  "actor_id"    varchar NULL,             -- user id (collector/admin) or NULL
  "actor_type"  varchar(20) NOT NULL,     -- user | system | webhook
  "amount"      decimal(10,2) NULL,
  "note"        text NULL,
  "created_at"  timestamp NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_audit_payment ON payment_audit ("payment_id");
CREATE INDEX IF NOT EXISTS idx_payment_audit_created ON payment_audit ("created_at");

-- 3) Order idempotency keys — safe retries of POST /orders.
CREATE TABLE IF NOT EXISTS idempotency_keys (
  "key"          varchar(128) PRIMARY KEY NOT NULL,
  "user_id"      varchar NOT NULL,
  "request_hash" varchar(64) NOT NULL,
  "order_id"     varchar NOT NULL REFERENCES orders ("id"),
  "created_at"   timestamp NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_idem_user ON idempotency_keys ("user_id");

COMMIT;

-- ── Verification (expected results noted) ──────────────────────────────────
-- SELECT COUNT(*) FROM information_schema.tables
--   WHERE table_name IN ('payments','payment_audit','idempotency_keys');      -- 3
-- SELECT COUNT(*) FROM orders;          -- UNCHANGED vs pre-migration count
-- SELECT indexname FROM pg_indexes WHERE tablename='payments';                -- 6 rows

-- ── Rollback (only if the deployment is reverted) ───────────────────────────
-- BEGIN;
--   DROP TABLE IF EXISTS idempotency_keys;
--   DROP TABLE IF EXISTS payment_audit;
--   DROP TABLE IF EXISTS payments;
-- COMMIT;
