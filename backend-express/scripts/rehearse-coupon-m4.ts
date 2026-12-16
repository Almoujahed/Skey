import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { Client } from 'pg';

const port = 55445;
const databaseName = 'pg_coupon_m4';
const baseUrl = `postgres://postgres:postgres@127.0.0.1:${port}`;
const databaseUrl = `${baseUrl}/${databaseName}`;

process.env.DB_TYPE = 'postgres';
process.env.DATABASE_URL = databaseUrl;
process.env.NODE_ENV = 'development';
process.env.DB_SPATIAL = 'off';
process.env.JWT_SECRET = 'm4-rehearsal-secret';
process.env.SKEY_BASE_CURRENCY = 'YER';
process.env.LOCAL_PG_CONFIRMED = crypto.createHash('sha256').update(`127.0.0.1:${databaseName}`).digest('hex');

const { AppDataSource } = require('../src/config/database');
const { couponService } = require('../src/services/business/couponService');
const { couponAdminService } = require('../src/services/business/couponAdminService');
const { orderService } = require('../src/services/business/orderService');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Coupon } = require('../src/models/Coupon');
const { CouponRedemption } = require('../src/models/CouponRedemption');
const { Order } = require('../src/models/Order');

const migrationSql = fs.readFileSync(path.join(__dirname, 'migration-m4-coupon-engine.sql'), 'utf8');
const rollbackSql = fs.readFileSync(path.join(__dirname, 'rollback-m4-coupon-engine.sql'), 'utf8');
const m2Sql = fs.readFileSync(path.join(__dirname, 'migration-m2-payment-system.sql'), 'utf8');

const columnExists = async (client: Client, table: string, column: string): Promise<boolean> => {
  const result = await client.query(
    `SELECT 1 FROM information_schema.columns WHERE table_name = $1 AND column_name = $2`,
    [table, column]
  );
  return result.rowCount === 1;
};

const tableExists = async (client: Client, table: string): Promise<boolean> => {
  const result = await client.query(`SELECT 1 FROM information_schema.tables WHERE table_name = $1`, [table]);
  return result.rowCount === 1;
};

const main = async () => {
  const EmbeddedPostgres = require('embedded-postgres').default;
  const databaseDir = path.join(os.tmpdir(), `skey-m4-${Date.now()}`);
  const pg = new EmbeddedPostgres({ databaseDir, port, user: 'postgres', password: 'postgres', persistent: false });
  let client: Client | null = null;
  const summary: Record<string, unknown> = {};

  try {
    await pg.initialise();
    await pg.start();
    const admin = new Client({ connectionString: `${baseUrl}/postgres` });
    await admin.connect();
    await admin.query(`DROP DATABASE IF EXISTS ${databaseName}`);
    await admin.query(`CREATE DATABASE ${databaseName}`);
    await admin.end();

    client = new Client({ connectionString: databaseUrl });
    await client.connect();
    await client.query(`CREATE OR REPLACE FUNCTION uuid_generate_v4() RETURNS uuid AS 'SELECT gen_random_uuid()' LANGUAGE sql VOLATILE`);

    await AppDataSource.initialize();
    await client.query(m2Sql);

    const user = await AppDataSource.getRepository(User).save(
      AppDataSource.getRepository(User).create({
        email: 'm4@example.test',
        passwordHash: 'x',
        firstName: 'M4',
        lastName: 'Rehearsal',
        isActive: true,
      })
    );
    const secondUser = await AppDataSource.getRepository(User).save(
      AppDataSource.getRepository(User).create({
        email: 'm4-second@example.test',
        passwordHash: 'x',
        firstName: 'M4',
        lastName: 'Second',
        isActive: true,
      })
    );
    const address = await AppDataSource.getRepository(UserAddress).save(
      AppDataSource.getRepository(UserAddress).create({ userId: user.id, city: 'Sanaa', streetAddress: 'Main' })
    );
    const secondAddress = await AppDataSource.getRepository(UserAddress).save(
      AppDataSource.getRepository(UserAddress).create({ userId: secondUser.id, city: 'Sanaa', streetAddress: 'Second' })
    );
    const category = await AppDataSource.getRepository(Category).save(
      AppDataSource.getRepository(Category).create({ name: 'M4 Category', slug: 'm4-category', isActive: true })
    );
    const product = await AppDataSource.getRepository(Product).save(
      AppDataSource.getRepository(Product).create({
        sku: 'M4-PRODUCT',
        name: 'M4 Product',
        slug: 'm4-product',
        categoryId: category.id,
        basePrice: 280,
        unit: 'piece',
        stockQuantity: 50,
        isActive: true,
      })
    );
    const coupon = await AppDataSource.getRepository(Coupon).save(
      AppDataSource.getRepository(Coupon).create({
        code: 'PGREHEARSAL',
        name: 'M4 Rehearsal',
        discountType: 'percentage',
        discountValue: 50,
        minOrderAmount: 200,
        maxDiscountAmount: 100,
        thresholdCurrency: 'YER',
        discountCurrency: 'YER',
        expiresAt: new Date(Date.now() + 86400000),
        isActive: true,
        usesCount: 0,
      })
    );

    await client.query(rollbackSql);
    summary.preM4 = {
      redemptionsRemoved: !(await tableExists(client, 'coupon_redemptions')),
      ratesRemoved: !(await tableExists(client, 'exchange_rates')),
      thresholdRemoved: !(await columnExists(client, 'coupons', 'threshold_currency')),
    };

    await client.query(migrationSql);
    summary.m4Applied = {
      redemptionsCreated: await tableExists(client, 'coupon_redemptions'),
      ratesCreated: await tableExists(client, 'exchange_rates'),
      thresholdAdded: await columnExists(client, 'coupons', 'threshold_currency'),
      orderCurrencyAdded: await columnExists(client, 'orders', 'currency'),
    };

    await couponAdminService.upsertExchangeRate({ baseCurrency: 'YER', quoteCurrency: 'USD', rate: 2 });
    coupon.thresholdCurrency = 'USD';
    await AppDataSource.getRepository(Coupon).save(coupon);

    const below = await couponService.quote(user.id, coupon.code, [{ productId: product.id, quantity: 1 }]);
    const reached = await couponService.quote(user.id, coupon.code, [{ productId: product.id, quantity: 2 }]);
    const order = await orderService.createOrder({
      userId: user.id,
      addressId: address.id,
      paymentMethod: 'cash',
      couponCode: coupon.code,
      items: [{ productId: product.id, quantity: 2 }],
    });
    summary.engine = {
      belowRemaining: below.remainingAmount,
      reachedDiscount: reached.discount,
      orderTotal: Number(order.total),
      orderCurrency: order.currency,
      orderRate: Number(order.exchangeRate),
      redemptions: await AppDataSource.getRepository(CouponRedemption).count({ where: { orderId: order.id } }),
    };

    const stockBefore = Number((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))?.stockQuantity);
    let thresholdRejected = false;
    try {
      await orderService.createOrder({
        userId: user.id,
        addressId: address.id,
        paymentMethod: 'cash',
        couponCode: coupon.code,
        items: [{ productId: product.id, quantity: 1 }],
      });
    } catch (error: any) {
      thresholdRejected = error.code === 'COUPON_THRESHOLD_NOT_MET';
    }
    const stockAfter = Number((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))?.stockQuantity);
    summary.thresholdLoss = { rejected: thresholdRejected, stockUnchanged: stockBefore === stockAfter };

    const raceCoupon = await AppDataSource.getRepository(Coupon).save(
      AppDataSource.getRepository(Coupon).create({
        code: 'PGRACE',
        name: 'PG Race',
        discountType: 'percentage',
        discountValue: 10,
        maxUses: 1,
        expiresAt: new Date(Date.now() + 86400000),
        isActive: true,
        usesCount: 0,
      })
    );
    const race = await Promise.allSettled([
      orderService.createOrder({ userId: user.id, addressId: address.id, paymentMethod: 'cash', couponCode: raceCoupon.code, items: [{ productId: product.id, quantity: 1 }] }),
      orderService.createOrder({ userId: secondUser.id, addressId: secondAddress.id, paymentMethod: 'cash', couponCode: raceCoupon.code, items: [{ productId: product.id, quantity: 1 }] }),
    ]);
    summary.concurrentLastUse = {
      succeeded: race.filter((result) => result.status === 'fulfilled').length,
      rejected: race.filter((result) => result.status === 'rejected').length,
      usesCount: Number((await AppDataSource.getRepository(Coupon).findOne({ where: { id: raceCoupon.id } }))?.usesCount),
    };

    const countsBeforeRollback = {
      users: await AppDataSource.getRepository(User).count(),
      coupons: await AppDataSource.getRepository(Coupon).count(),
      orders: await AppDataSource.getRepository(Order).count(),
      redemptions: await AppDataSource.getRepository(CouponRedemption).count(),
    };

    await client.query(rollbackSql);
    summary.rollback = {
      redemptionsRemoved: !(await tableExists(client, 'coupon_redemptions')),
      ratesRemoved: !(await tableExists(client, 'exchange_rates')),
      thresholdRemoved: !(await columnExists(client, 'coupons', 'threshold_currency')),
      orderCurrencyRemoved: !(await columnExists(client, 'orders', 'currency')),
      dataPreserved:
        (await AppDataSource.getRepository(User).count()) === countsBeforeRollback.users &&
        (await AppDataSource.getRepository(Coupon).count()) === countsBeforeRollback.coupons &&
        (await AppDataSource.getRepository(Order).count()) === countsBeforeRollback.orders,
      counts: countsBeforeRollback,
    };

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
    if (client) await client.end();
    await pg.stop();
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
