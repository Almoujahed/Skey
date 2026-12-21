BEGIN;

DROP TABLE IF EXISTS coupon_redemptions;
DROP TABLE IF EXISTS exchange_rates;

ALTER TABLE coupons DROP COLUMN IF EXISTS is_stackable;
ALTER TABLE coupons DROP COLUMN IF EXISTS free_delivery;
ALTER TABLE coupons DROP COLUMN IF EXISTS is_first_order_only;
ALTER TABLE coupons DROP COLUMN IF EXISTS eligible_customer_ids;
ALTER TABLE coupons DROP COLUMN IF EXISTS eligible_category_ids;
ALTER TABLE coupons DROP COLUMN IF EXISTS eligible_product_ids;
ALTER TABLE coupons DROP COLUMN IF EXISTS discount_currency;
ALTER TABLE coupons DROP COLUMN IF EXISTS threshold_currency;

ALTER TABLE orders DROP COLUMN IF EXISTS coupon_snapshot;
ALTER TABLE orders DROP COLUMN IF EXISTS discount_currency;
ALTER TABLE orders DROP COLUMN IF EXISTS exchange_rate;
ALTER TABLE orders DROP COLUMN IF EXISTS threshold_currency;
ALTER TABLE orders DROP COLUMN IF EXISTS eligible_subtotal;
ALTER TABLE orders DROP COLUMN IF EXISTS currency;

COMMIT;
