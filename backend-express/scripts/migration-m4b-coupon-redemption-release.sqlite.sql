BEGIN;

ALTER TABLE coupon_redemptions ADD COLUMN released_at datetime NULL;
ALTER TABLE coupon_redemptions ADD COLUMN release_reason varchar(50) NULL;
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_released_at ON coupon_redemptions(released_at);

COMMIT;
