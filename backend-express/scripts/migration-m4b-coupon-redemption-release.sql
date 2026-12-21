BEGIN;

ALTER TABLE coupon_redemptions ADD COLUMN IF NOT EXISTS released_at timestamptz NULL;
ALTER TABLE coupon_redemptions ADD COLUMN IF NOT EXISTS release_reason varchar(50) NULL;
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_released_at ON coupon_redemptions(released_at);

COMMIT;
