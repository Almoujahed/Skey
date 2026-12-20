BEGIN;

DROP INDEX IF EXISTS idx_coupon_redemptions_released_at;
ALTER TABLE coupon_redemptions DROP COLUMN IF EXISTS release_reason;
ALTER TABLE coupon_redemptions DROP COLUMN IF EXISTS released_at;

COMMIT;
