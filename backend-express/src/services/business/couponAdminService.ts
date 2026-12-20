import { AppDataSource } from '../../config/database';
import { STORE_BASE_CURRENCY, normalizeCurrency } from '../../config/currency';
import { Coupon, DiscountType } from '../../models/Coupon';
import { CouponRedemption } from '../../models/CouponRedemption';
import { ExchangeRate } from '../../models/ExchangeRate';
import { ConflictError, NotFoundError, ValidationError } from '../../utils/errors';

const optionalNonNegative = (value: unknown, field: string): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue) || numberValue < 0) {
    throw new ValidationError(`${field} must be a non-negative number`);
  }
  return numberValue;
};

const optionalPositiveInt = (value: unknown, field: string): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const numberValue = Number(value);
  if (!Number.isInteger(numberValue) || numberValue < 1) {
    throw new ValidationError(`${field} must be a positive integer`);
  }
  return numberValue;
};

const stringList = (value: unknown, field: string): string[] | undefined => {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
    throw new ValidationError(`${field} must be an array of IDs`);
  }
  return [...new Set(value.map((entry) => entry.trim()).filter(Boolean))];
};

const parseDate = (value: unknown, field: string): Date | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new ValidationError(`${field} must be a valid date`);
  return date;
};

const normalizePayload = (input: any, existing?: Coupon) => {
  const code = input.code !== undefined ? String(input.code).trim().toUpperCase() : existing?.code;
  const name = input.name !== undefined ? String(input.name).trim() : existing?.name || code;
  if (!code || !/^[A-Z0-9_-]{2,50}$/.test(code)) {
    throw new ValidationError('Coupon code must be 2-50 characters using letters, numbers, dash or underscore');
  }
  if (!name) throw new ValidationError('Coupon name is required');

  const discountType = (input.discountType ?? existing?.discountType ?? 'percentage') as DiscountType;
  if (!['percentage', 'fixed_amount'].includes(discountType)) {
    throw new ValidationError('discountType must be percentage or fixed_amount');
  }
  const freeDelivery = Boolean(input.freeDelivery ?? existing?.freeDelivery ?? false);
  const discountValue = Number(input.discountValue ?? existing?.discountValue ?? 0);
  if (!Number.isFinite(discountValue) || discountValue < 0 || (!freeDelivery && discountValue <= 0)) {
    throw new ValidationError('discountValue must be greater than zero');
  }
  if (discountType === 'percentage' && discountValue > 100) {
    throw new ValidationError('Percentage discount cannot exceed 100%');
  }

  const minOrderAmount = optionalNonNegative(
    input.minOrderAmount !== undefined ? input.minOrderAmount : existing?.minOrderAmount,
    'minOrderAmount'
  );
  const maxDiscountAmount = optionalNonNegative(
    input.maxDiscountAmount !== undefined ? input.maxDiscountAmount : existing?.maxDiscountAmount,
    'maxDiscountAmount'
  );
  const thresholdCurrency = normalizeCurrency(
    input.thresholdCurrency ?? existing?.thresholdCurrency,
    STORE_BASE_CURRENCY
  );
  const discountCurrency = normalizeCurrency(
    input.discountCurrency ?? existing?.discountCurrency,
    STORE_BASE_CURRENCY
  );
  if (discountCurrency !== STORE_BASE_CURRENCY) {
    throw new ValidationError(`discountCurrency must be ${STORE_BASE_CURRENCY}`);
  }

  const startsAt = parseDate(input.startsAt !== undefined ? input.startsAt : existing?.startsAt, 'startsAt');
  const expiresAt = parseDate(
    input.expiresAt !== undefined ? input.expiresAt : existing?.expiresAt,
    'expiresAt'
  );
  if (!expiresAt) throw new ValidationError('Coupon expiry is required');
  if (startsAt && startsAt >= expiresAt) throw new ValidationError('startsAt must be before expiresAt');

  return {
    code,
    name,
    description:
      input.description !== undefined
        ? String(input.description || '').trim() || undefined
        : existing?.description,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscountAmount,
    maxUses: optionalPositiveInt(
      input.maxUses !== undefined ? input.maxUses : existing?.maxUses,
      'maxUses'
    ),
    maxUsesPerUser: optionalPositiveInt(
      input.maxUsesPerUser !== undefined ? input.maxUsesPerUser : existing?.maxUsesPerUser,
      'maxUsesPerUser'
    ),
    thresholdCurrency,
    discountCurrency,
    eligibleProductIds: stringList(
      input.eligibleProductIds !== undefined ? input.eligibleProductIds : existing?.eligibleProductIds,
      'eligibleProductIds'
    ),
    eligibleCategoryIds: stringList(
      input.eligibleCategoryIds !== undefined ? input.eligibleCategoryIds : existing?.eligibleCategoryIds,
      'eligibleCategoryIds'
    ),
    eligibleCustomerIds: stringList(
      input.eligibleCustomerIds !== undefined ? input.eligibleCustomerIds : existing?.eligibleCustomerIds,
      'eligibleCustomerIds'
    ),
    isFirstOrderOnly: Boolean(input.isFirstOrderOnly ?? existing?.isFirstOrderOnly ?? false),
    freeDelivery,
    isStackable: Boolean(input.isStackable ?? existing?.isStackable ?? false),
    startsAt,
    expiresAt,
    isActive: Boolean(input.isActive ?? existing?.isActive ?? true),
  };
};

export class CouponAdminService {
  async list() {
    const couponRepository = AppDataSource.getRepository(Coupon);
    const redemptionRepository = AppDataSource.getRepository(CouponRedemption);
    const [coupons, totals] = await Promise.all([
      couponRepository.find({ order: { createdAt: 'DESC' } }),
      redemptionRepository
        .createQueryBuilder('redemption')
        .select('redemption.coupon_id', 'couponId')
        .addSelect('SUM(redemption.discount_amount)', 'totalDiscount')
        .addSelect('COUNT(*)', 'redemptions')
        .groupBy('redemption.coupon_id')
        .getRawMany(),
    ]);
    const totalsByCoupon = new Map(
      totals.map((row) => [
        row.couponId,
        {
          totalDiscount: Number(row.totalDiscount || 0),
          redemptions: Number(row.redemptions || 0),
        },
      ])
    );
    return coupons.map((coupon) => ({
      ...coupon,
      totalDiscount: totalsByCoupon.get(coupon.id)?.totalDiscount || 0,
      redemptions: totalsByCoupon.get(coupon.id)?.redemptions || 0,
    }));
  }

  async create(input: any) {
    const repository = AppDataSource.getRepository(Coupon);
    const data = normalizePayload(input);
    const existing = await repository.findOne({ where: { code: data.code } });
    if (existing) throw new ConflictError(`Coupon ${data.code} already exists`);
    return repository.save(repository.create({ ...data, usesCount: 0 }));
  }

  async update(id: string, input: any) {
    const repository = AppDataSource.getRepository(Coupon);
    const existing = await repository.findOne({ where: { id } });
    if (!existing) throw new NotFoundError('Coupon');
    const data = normalizePayload(input, existing);
    if (data.code !== existing.code) {
      const duplicate = await repository.findOne({ where: { code: data.code } });
      if (duplicate) throw new ConflictError(`Coupon ${data.code} already exists`);
    }
    Object.assign(existing, data);
    return repository.save(existing);
  }

  async listRedemptions(couponId: string) {
    const coupon = await AppDataSource.getRepository(Coupon).findOne({ where: { id: couponId } });
    if (!coupon) throw new NotFoundError('Coupon');
    return AppDataSource.getRepository(CouponRedemption)
      .createQueryBuilder('redemption')
      .leftJoin('orders', 'order', 'order.id = redemption.order_id')
      .select('redemption.id', 'id')
      .addSelect('redemption.order_id', 'orderId')
      .addSelect('order.order_number', 'orderNumber')
      .addSelect('order.status', 'orderStatus')
      .addSelect('redemption.user_id', 'userId')
      .addSelect('redemption.discount_amount', 'discountAmount')
      .addSelect('redemption.eligible_subtotal', 'eligibleSubtotal')
      .addSelect('redemption.currency', 'currency')
      .addSelect('redemption.threshold_currency', 'thresholdCurrency')
      .addSelect('redemption.exchange_rate', 'exchangeRate')
      .addSelect('redemption.created_at', 'createdAt')
      .addSelect('redemption.released_at', 'releasedAt')
      .addSelect('redemption.release_reason', 'releaseReason')
      .where('redemption.coupon_id = :couponId', { couponId })
      .orderBy('redemption.created_at', 'DESC')
      .getRawMany();
  }

  async listExchangeRates() {
    return AppDataSource.getRepository(ExchangeRate).find({
      order: { baseCurrency: 'ASC', quoteCurrency: 'ASC' },
    });
  }

  async upsertExchangeRate(input: any, adminId?: string) {
    const baseCurrency = normalizeCurrency(input.baseCurrency, STORE_BASE_CURRENCY);
    const quoteCurrency = normalizeCurrency(input.quoteCurrency, '');
    const rate = Number(input.rate);
    if (!quoteCurrency || quoteCurrency === baseCurrency) {
      throw new ValidationError('quoteCurrency must be different from baseCurrency');
    }
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new ValidationError('Exchange rate must be greater than zero');
    }
    const repository = AppDataSource.getRepository(ExchangeRate);
    const existing = await repository.findOne({ where: { baseCurrency, quoteCurrency } });
    if (existing) {
      existing.rate = rate;
      existing.isActive = input.isActive ?? true;
      if (adminId) existing.createdBy = adminId;
      return repository.save(existing);
    }
    return repository.save(
      repository.create({
        baseCurrency,
        quoteCurrency,
        rate,
        isActive: input.isActive ?? true,
        createdBy: adminId,
      })
    );
  }
}

export const couponAdminService = new CouponAdminService();
