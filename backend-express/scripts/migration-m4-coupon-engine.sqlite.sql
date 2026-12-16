BEGIN;

ALTER TABLE coupons ADD COLUMN threshold_currency varchar(8) NOT NULL DEFAULT 'YER';
ALTER TABLE coupons ADD COLUMN discount_currency varchar(8) NOT NULL DEFAULT 'YER';
ALTER TABLE coupons ADD COLUMN eligible_product_ids text;
ALTER TABLE coupons ADD COLUMN eligible_category_ids text;
ALTER TABLE coupons ADD COLUMN eligible_customer_ids text;
ALTER TABLE coupons ADD COLUMN is_first_order_only boolean NOT NULL DEFAULT 0;
ALTER TABLE coupons ADD COLUMN free_delivery boolean NOT NULL DEFAULT 0;
ALTER TABLE coupons ADD COLUMN is_stackable boolean NOT NULL DEFAULT 0;

ALTER TABLE orders ADD COLUMN currency varchar(8) NOT NULL DEFAULT 'YER';
ALTER TABLE orders ADD COLUMN eligible_subtotal decimal(14,2) NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN threshold_currency varchar(8);
ALTER TABLE orders ADD COLUMN exchange_rate decimal(20,8);
ALTER TABLE orders ADD COLUMN discount_currency varchar(8);
ALTER TABLE orders ADD COLUMN coupon_snapshot text;

CREATE TABLE coupon_redemptions (
  id varchar PRIMARY KEY NOT NULL,
  coupon_id varchar NOT NULL REFERENCES coupons(id),
  order_id varchar NOT NULL REFERENCES orders(id),
  user_id varchar NOT NULL REFERENCES users(id),
  coupon_code varchar(50) NOT NULL,
  discount_amount decimal(14,2) NOT NULL,
  eligible_subtotal decimal(14,2) NOT NULL,
  currency varchar(8) NOT NULL,
  threshold_currency varchar(8) NOT NULL,
  exchange_rate decimal(20,8) NOT NULL,
  created_at datetime NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX uq_coupon_redemptions_order_coupon ON coupon_redemptions(order_id, coupon_id);
CREATE INDEX idx_coupon_redemptions_coupon ON coupon_redemptions(coupon_id);
CREATE INDEX idx_coupon_redemptions_user ON coupon_redemptions(user_id);

CREATE TABLE exchange_rates (
  id varchar PRIMARY KEY NOT NULL,
  base_currency varchar(8) NOT NULL,
  quote_currency varchar(8) NOT NULL,
  rate decimal(20,8) NOT NULL,
  is_active boolean NOT NULL DEFAULT 1,
  created_by varchar,
  created_at datetime NOT NULL DEFAULT (datetime('now')),
  updated_at datetime NOT NULL DEFAULT (datetime('now')),
  CONSTRAINT uq_exchange_rates_pair UNIQUE(base_currency, quote_currency)
);

COMMIT;
