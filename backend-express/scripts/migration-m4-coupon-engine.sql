BEGIN;

ALTER TABLE coupons ADD COLUMN IF NOT EXISTS threshold_currency varchar(8) NOT NULL DEFAULT 'YER';
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS discount_currency varchar(8) NOT NULL DEFAULT 'YER';
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS eligible_product_ids text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS eligible_category_ids text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS eligible_customer_ids text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS is_first_order_only boolean NOT NULL DEFAULT false;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS free_delivery boolean NOT NULL DEFAULT false;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS is_stackable boolean NOT NULL DEFAULT false;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS currency varchar(8) NOT NULL DEFAULT 'YER';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS eligible_subtotal decimal(14,2) NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS threshold_currency varchar(8);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS exchange_rate decimal(20,8);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_currency varchar(8);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_snapshot text;

CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES coupons(id),
  order_id uuid NOT NULL REFERENCES orders(id),
  user_id uuid NOT NULL REFERENCES users(id),
  coupon_code varchar(50) NOT NULL,
  discount_amount decimal(14,2) NOT NULL,
  eligible_subtotal decimal(14,2) NOT NULL,
  currency varchar(8) NOT NULL,
  threshold_currency varchar(8) NOT NULL,
  exchange_rate decimal(20,8) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_coupon_redemptions_order_coupon ON coupon_redemptions(order_id, coupon_id);
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon ON coupon_redemptions(coupon_id);
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_user ON coupon_redemptions(user_id);

CREATE TABLE IF NOT EXISTS exchange_rates (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  base_currency varchar(8) NOT NULL,
  quote_currency varchar(8) NOT NULL,
  rate decimal(20,8) NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_by varchar,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_exchange_rates_pair UNIQUE(base_currency, quote_currency)
);

COMMIT;
