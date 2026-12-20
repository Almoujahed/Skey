import { EntityManager, IsNull, Not } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { STORE_BASE_CURRENCY, calculateDeliveryFee, normalizeCurrency, roundMoney } from '../../config/currency';
import { Coupon } from '../../models/Coupon';
import { CouponRedemption } from '../../models/CouponRedemption';
import { ExchangeRate } from '../../models/ExchangeRate';
import { Order } from '../../models/Order';
import { AppError, NotFoundError, ValidationError } from '../../utils/errors';
import { OrderPricingInput, PricedOrderLine, priceOrderItems } from './orderPricing';

export interface CouponEvaluationInput {
  userId: string;
  code: string;
  lines: PricedOrderLine[];
  subtotal: number;
  deliveryFee: number;
  lock?: boolean;
  now?: Date;
}

export interface CouponEvaluation {
  coupon: Coupon;
  eligible: boolean;
  reasonCode?: string;
  reason?: string;
  currency: string;
  subtotal: number;
  eligibleSubtotal: number;
  thresholdAmount: number;
  thresholdCurrency: string;
  thresholdSubtotal: number;
  remainingAmount: number;
  exchangeRate: number;
  discountCurrency: string;
  itemDiscount: number;
  deliveryDiscount: number;
  discount: number;
  deliveryFee: number;
  total: number;
  snapshot: Record<string, unknown>;
}

const includesOrEmpty = (values: string[] | undefined, value: string): boolean =>
  !values || values.length === 0 || values.includes(value);

const resolveRate = async (manager: EntityManager, baseCurrency: string, quoteCurrency: string): Promise<number> => {
  if (baseCurrency === quoteCurrency) return 1;
  const exchangeRate = await manager.getRepository(ExchangeRate).findOne({
    where: { baseCurrency, quoteCurrency, isActive: true },
  });
  const rate = Number(exchangeRate?.rate);
  if (!exchangeRate || !Number.isFinite(rate) || rate <= 0) {
    throw new AppError(
      `Exchange rate is not configured for ${baseCurrency}/${quoteCurrency}`,
      422,
      'EXCHANGE_RATE_NOT_CONFIGURED'
    );
  }
  return rate;
};

export class CouponService {
  async evaluate(manager: EntityManager, input: CouponEvaluationInput): Promise<CouponEvaluation> {
    const code = input.code.trim().toUpperCase();
    if (!code) throw new ValidationError('Coupon code is required');

    const query = manager
      .getRepository(Coupon)
      .createQueryBuilder('coupon')
      .where('LOWER(coupon.code) = LOWER(:code)', { code });
    if (input.lock && process.env.DB_TYPE !== 'sqlite') query.setLock('pessimistic_write');
    const coupon = await query.getOne();
    if (!coupon) throw new NotFoundError('Coupon');

    const now = input.now || new Date();
    const currency = STORE_BASE_CURRENCY;
    const thresholdCurrency = normalizeCurrency(coupon.thresholdCurrency, currency);
    const discountCurrency = normalizeCurrency(coupon.discountCurrency, currency);
    if (discountCurrency !== currency) {
      throw new AppError(
        `Coupon discount currency ${discountCurrency} must match the store base currency ${currency}`,
        422,
        'DISCOUNT_CURRENCY_UNSUPPORTED'
      );
    }

    const exchangeRate = await resolveRate(manager, currency, thresholdCurrency);
    const eligibleSubtotal = roundMoney(
      input.lines
        .filter(
          (line) =>
            includesOrEmpty(coupon.eligibleProductIds, line.productId) &&
            includesOrEmpty(coupon.eligibleCategoryIds, line.categoryId)
        )
        .reduce((sum, line) => sum + line.total, 0)
    );
    const thresholdAmount = Number(coupon.minOrderAmount || 0);
    const exactThresholdSubtotal = eligibleSubtotal / exchangeRate;
    const thresholdSubtotal = roundMoney(exactThresholdSubtotal);
    const remainingAmount = roundMoney(Math.max(0, thresholdAmount - exactThresholdSubtotal));

    let reasonCode: string | undefined;
    let reason: string | undefined;
    const reject = (codeValue: string, message: string) => {
      if (!reasonCode) {
        reasonCode = codeValue;
        reason = message;
      }
    };

    if (!coupon.isActive) reject('COUPON_INACTIVE', 'Coupon is inactive');
    if (coupon.startsAt && now < new Date(coupon.startsAt)) {
      reject('COUPON_NOT_STARTED', 'Coupon is not active yet');
    }
    if (coupon.expiresAt && now > new Date(coupon.expiresAt)) {
      reject('COUPON_EXPIRED', 'Coupon has expired');
    }
    if (!includesOrEmpty(coupon.eligibleCustomerIds, input.userId)) {
      reject('COUPON_CUSTOMER_NOT_ELIGIBLE', 'Customer is not eligible for this coupon');
    }

    const orderRepository = manager.getRepository(Order);
    const redemptionRepository = manager.getRepository(CouponRedemption);
    if (coupon.isFirstOrderOnly) {
      const previousOrders = await orderRepository.count({ where: { userId: input.userId } });
      if (previousOrders > 0) reject('COUPON_FIRST_ORDER_ONLY', 'Coupon is valid for the first order only');
    }

    if (coupon.maxUses !== undefined && coupon.maxUses !== null) {
      const redemptionCount = await redemptionRepository.count({
        where: { couponId: coupon.id, releasedAt: IsNull() },
      });
      const orderCount = await orderRepository.count({
        where: { couponCode: coupon.code, status: Not('cancelled') },
      });
      if (Math.max(Number(coupon.usesCount || 0), redemptionCount, orderCount) >= Number(coupon.maxUses)) {
        reject('COUPON_USAGE_LIMIT_REACHED', 'Coupon usage limit has been reached');
      }
    }

    if (coupon.maxUsesPerUser !== undefined && coupon.maxUsesPerUser !== null) {
      const userRedemptions = await redemptionRepository.count({
        where: { couponId: coupon.id, userId: input.userId, releasedAt: IsNull() },
      });
      const userOrders = await orderRepository.count({
        where: { userId: input.userId, couponCode: coupon.code, status: Not('cancelled') },
      });
      if (Math.max(userRedemptions, userOrders) >= Number(coupon.maxUsesPerUser)) {
        reject('COUPON_USER_USAGE_LIMIT_REACHED', 'Coupon usage limit for this customer has been reached');
      }
    }

    if (exactThresholdSubtotal + 1e-8 < thresholdAmount) {
      reject(
        'COUPON_THRESHOLD_NOT_MET',
        `Eligible purchase must reach ${thresholdAmount} ${thresholdCurrency}`
      );
    }

    const eligible = !reasonCode;
    let itemDiscount = 0;
    let deliveryDiscount = 0;

    if (eligible) {
      if (coupon.freeDelivery) {
        deliveryDiscount = input.deliveryFee;
      } else {
        const rawDiscount =
          coupon.discountType === 'percentage'
            ? (eligibleSubtotal * Number(coupon.discountValue)) / 100
            : Number(coupon.discountValue);
        const cappedByRule =
          coupon.maxDiscountAmount !== undefined && coupon.maxDiscountAmount !== null
            ? Math.min(rawDiscount, Number(coupon.maxDiscountAmount))
            : rawDiscount;
        itemDiscount = roundMoney(Math.max(0, Math.min(cappedByRule, eligibleSubtotal)));
      }
    }

    const discount = roundMoney(itemDiscount + deliveryDiscount);
    const total = roundMoney(input.subtotal + input.deliveryFee - discount);

    return {
      coupon,
      eligible,
      reasonCode,
      reason,
      currency,
      subtotal: roundMoney(input.subtotal),
      eligibleSubtotal,
      thresholdAmount,
      thresholdCurrency,
      thresholdSubtotal,
      remainingAmount,
      exchangeRate,
      discountCurrency,
      itemDiscount,
      deliveryDiscount,
      discount,
      deliveryFee: input.deliveryFee,
      total,
      snapshot: {
        couponId: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: Number(coupon.discountValue),
        minOrderAmount: thresholdAmount,
        maxDiscountAmount:
          coupon.maxDiscountAmount === undefined || coupon.maxDiscountAmount === null
            ? null
            : Number(coupon.maxDiscountAmount),
        thresholdCurrency,
        discountCurrency,
        freeDelivery: Boolean(coupon.freeDelivery),
        exchangeRate,
        thresholdSubtotal,
      },
    };
  }

  async quote(userId: string, code: string, items: OrderPricingInput[]) {
    if (!userId) throw new ValidationError('Authentication required');
    if (!items?.length) throw new ValidationError('Order items are required');
    const priced = await priceOrderItems(AppDataSource.manager, items);
    const deliveryFee = calculateDeliveryFee(priced.subtotal);
    const evaluation = await this.evaluate(AppDataSource.manager, {
      userId,
      code,
      lines: priced.lines,
      subtotal: priced.subtotal,
      deliveryFee,
    });
    const { coupon: _coupon, snapshot: _snapshot, ...result } = evaluation;
    return {
      ...result,
      priceMismatches: priced.priceMismatches,
      coupon: {
        id: evaluation.coupon.id,
        code: evaluation.coupon.code,
        name: evaluation.coupon.name,
        discountType: evaluation.coupon.discountType,
        discountValue: Number(evaluation.coupon.discountValue),
        freeDelivery: Boolean(evaluation.coupon.freeDelivery),
      },
    };
  }

  async redeem(manager: EntityManager, evaluation: CouponEvaluation, orderId: string, userId: string): Promise<void> {
    if (!evaluation.eligible) {
      throw new AppError(evaluation.reason || 'Coupon is not eligible', 400, evaluation.reasonCode || 'COUPON_INELIGIBLE');
    }
    const redemptionRepository = manager.getRepository(CouponRedemption);
    const existing = await redemptionRepository.findOne({
      where: { orderId, couponId: evaluation.coupon.id },
    });
    if (existing) return;

    await redemptionRepository.save(
      redemptionRepository.create({
        couponId: evaluation.coupon.id,
        orderId,
        userId,
        couponCode: evaluation.coupon.code,
        discountAmount: evaluation.discount,
        eligibleSubtotal: evaluation.eligibleSubtotal,
        currency: evaluation.currency,
        thresholdCurrency: evaluation.thresholdCurrency,
        exchangeRate: evaluation.exchangeRate,
      })
    );
    await manager
      .getRepository(Coupon)
      .increment({ id: evaluation.coupon.id }, 'usesCount', 1);
  }

  async releaseRedemptionForOrder(manager: EntityManager, orderId: string, reason: string): Promise<void> {
    const releasedAt = new Date();
    const result = await manager
      .getRepository(CouponRedemption)
      .createQueryBuilder()
      .update(CouponRedemption)
      .set({ releasedAt, releaseReason: reason.slice(0, 50) })
      .where('order_id = :orderId AND released_at IS NULL', { orderId })
      .execute();
    if (!result.affected) return;

    const redemption = await manager.getRepository(CouponRedemption).findOne({ where: { orderId } });
    if (!redemption) return;

    await manager
      .getRepository(Coupon)
      .createQueryBuilder()
      .update(Coupon)
      .set({ usesCount: () => 'CASE WHEN uses_count > 0 THEN uses_count - 1 ELSE 0 END' })
      .where('id = :id', { id: redemption.couponId })
      .execute();
  }
}

export const assertSingleCouponPayload = (body: { couponCode?: unknown; couponCodes?: unknown }): void => {
  if (Array.isArray(body.couponCodes) && body.couponCodes.length > 1) {
    throw new AppError('Multiple coupons are not supported for a single order', 400, 'MULTI_COUPON_NOT_SUPPORTED');
  }
  if (typeof body.couponCode === 'string' && body.couponCode.includes(',')) {
    throw new AppError('Multiple coupons are not supported for a single order', 400, 'MULTI_COUPON_NOT_SUPPORTED');
  }
};

export const couponService = new CouponService();
