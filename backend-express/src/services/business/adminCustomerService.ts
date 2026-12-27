import { AppDataSource } from '../../config/database';
import { User } from '../../models/User';
import { UserAddress } from '../../models/UserAddress';
import { Order } from '../../models/Order';
import { Wallet } from '../../models/Wallet';
import { ShoppingCart } from '../../models/ShoppingCart';
import { NotFoundError, ValidationError, ConflictError, SkeyUnavailableError } from '../../utils/errors';
import { SKEY_ENABLED, isSkeyProductionMode } from '../../config/skeyDatabase';
import { skeyDataService } from '../skeyDataService';
import { invalidatePattern } from '../skeyCache';
import { generateRandomToken, hashPassword } from '../../utils/helpers';

const PHONE_COUNTRIES: Record<string, { country: string; countryCode: string }> = {
  '+966': { country: 'Saudi Arabia', countryCode: 'SA' },
  '+251': { country: 'Ethiopia', countryCode: 'ET' },
  '+967': { country: 'Yemen', countryCode: 'YE' },
  '+971': { country: 'United Arab Emirates', countryCode: 'AE' },
  '+965': { country: 'Kuwait', countryCode: 'KW' },
  '+974': { country: 'Qatar', countryCode: 'QA' },
  '+973': { country: 'Bahrain', countryCode: 'BH' },
  '+968': { country: 'Oman', countryCode: 'OM' },
  '+962': { country: 'Jordan', countryCode: 'JO' },
  '+20': { country: 'Egypt', countryCode: 'EG' },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CUSTOMER_GROUPS = new Set(['general', 'vip', 'wholesale']);

export interface AdminCustomerSummary {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  country: string | null;
  city: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: Date | null;
  createdAt: Date;
}

export interface AdminCustomerListResult {
  items: AdminCustomerSummary[];
  summary: {
    total: number;
    active: number;
    inactive: number;
    newToday: number;
  };
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

const baseCustomerQuery = () =>
  AppDataSource.getRepository(User)
    .createQueryBuilder('user')
    .where('user.deletedAt IS NULL')
    .andWhere(
      `NOT EXISTS (
        SELECT 1 FROM user_roles ur
        INNER JOIN roles r ON r.id = ur.role_id
        WHERE ur.user_id = user.id AND LOWER(r.name) IN ('admin', 'super_admin')
      )`
    );

export class AdminCustomerService {
  async listCustomers(
    options: {
      search?: string;
      status?: string;
      dateFrom?: string;
      dateTo?: string;
      page?: number;
      limit?: number;
      sortBy?: string;
    } = {}
  ): Promise<AdminCustomerListResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 12));

    const allCustomers = await baseCustomerQuery().getMany();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const summary = {
      total: allCustomers.length,
      active: allCustomers.filter((u) => u.isActive).length,
      inactive: allCustomers.filter((u) => !u.isActive).length,
      newToday: allCustomers.filter((u) => new Date(u.createdAt).getTime() >= todayStart.getTime()).length,
    };

    const query = baseCustomerQuery().orderBy('user.createdAt', 'DESC');
    if (options.status === 'active') query.andWhere('user.isActive = true');
    else if (options.status === 'inactive') query.andWhere('user.isActive = false');

    if (options.dateFrom) query.andWhere('user.createdAt >= :dateFrom', { dateFrom: options.dateFrom });
    if (options.dateTo) query.andWhere('user.createdAt <= :dateTo', { dateTo: options.dateTo });

    if (options.search?.trim()) {
      const term = `%${options.search.trim().toLowerCase()}%`;
      query.andWhere(
        `(LOWER(user.firstName) LIKE :term OR LOWER(user.lastName) LIKE :term OR LOWER(user.email) LIKE :term OR user.phone LIKE :term)`,
        { term }
      );
    }

    const users = await query.getMany();
    if (users.length === 0) {
      return { items: [], summary, meta: { page, limit, total: 0, totalPages: 0 } };
    }

    const userIds = users.map((u) => u.id);
    const addresses = await AppDataSource.getRepository(UserAddress)
      .createQueryBuilder('address')
      .where('address.userId IN (:...userIds)', { userIds })
      .andWhere('address.deletedAt IS NULL')
      .orderBy('address.isDefault', 'DESC')
      .addOrderBy('address.createdAt', 'DESC')
      .getMany();

    const addressByUser = new Map<string, UserAddress>();
    for (const address of addresses) {
      if (!addressByUser.has(address.userId)) addressByUser.set(address.userId, address);
    }

    const orderStats = await AppDataSource.getRepository(Order)
      .createQueryBuilder('order')
      .select('order.userId', 'userId')
      .addSelect("SUM(CASE WHEN order.status != 'cancelled' THEN 1 ELSE 0 END)", 'ordersCount')
      .addSelect("COALESCE(SUM(CASE WHEN order.status != 'cancelled' THEN order.total ELSE 0 END), 0)", 'totalSpent')
      .addSelect('MAX(order.createdAt)', 'lastOrderAt')
      .where('order.userId IN (:...userIds)', { userIds })
      .andWhere('order.deletedAt IS NULL')
      .groupBy('order.userId')
      .getRawMany();

    const statsByUser = new Map(
      orderStats.map((row) => [
        row.userId,
        {
          ordersCount: Number(row.ordersCount) || 0,
          totalSpent: round2(Number(row.totalSpent) || 0),
          lastOrderAt: row.lastOrderAt ? new Date(row.lastOrderAt) : null,
        },
      ])
    );

    let items: AdminCustomerSummary[] = users.map((user) => {
      const address = addressByUser.get(user.id);
      const stats = statsByUser.get(user.id) ?? { ordersCount: 0, totalSpent: 0, lastOrderAt: null };
      return {
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || address?.phone || null,
        country: address?.country || null,
        city: address?.city || null,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
        ordersCount: stats.ordersCount,
        totalSpent: stats.totalSpent,
        lastOrderAt: stats.lastOrderAt,
        createdAt: user.createdAt,
      };
    });

    if (options.sortBy === 'oldest') items = items.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    else if (options.sortBy === 'orders') items = items.sort((a, b) => b.ordersCount - a.ordersCount || b.totalSpent - a.totalSpent);
    else if (options.sortBy === 'spent') items = items.sort((a, b) => b.totalSpent - a.totalSpent);

    const total = items.length;
    const start = (page - 1) * limit;
    return {
      items: items.slice(start, start + limit),
      summary,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getCustomerDetails(id: string) {
    const user = await baseCustomerQuery().andWhere('user.id = :id', { id }).getOne();
    if (!user) throw new NotFoundError('Customer');

    const address = await AppDataSource.getRepository(UserAddress).findOne({
      where: { userId: id },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });

    const orderAgg = await AppDataSource.getRepository(Order)
      .createQueryBuilder('order')
      .select("SUM(CASE WHEN order.status != 'cancelled' THEN 1 ELSE 0 END)", 'ordersCount')
      .addSelect("COALESCE(SUM(CASE WHEN order.status != 'cancelled' THEN order.total ELSE 0 END), 0)", 'totalSpent')
      .addSelect("SUM(CASE WHEN order.status = 'cancelled' THEN 1 ELSE 0 END)", 'cancelledOrders')
      .addSelect("SUM(CASE WHEN order.status = 'returned' THEN 1 ELSE 0 END)", 'returnedOrders')
      .addSelect('MAX(order.createdAt)', 'lastOrderAt')
      .where('order.userId = :id', { id })
      .andWhere('order.deletedAt IS NULL')
      .getRawOne();

    const ordersCount = Number(orderAgg?.ordersCount) || 0;
    const totalSpent = round2(Number(orderAgg?.totalSpent) || 0);
    const averageOrderValue = ordersCount > 0 ? round2(totalSpent / ordersCount) : 0;

    const abandonedCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const abandonedCarts = await AppDataSource.getRepository(ShoppingCart)
      .createQueryBuilder('cart')
      .where('cart.userId = :id', { id })
      .andWhere('cart.updatedAt < :cutoff', { cutoff: abandonedCutoff })
      .andWhere('EXISTS (SELECT 1 FROM cart_items ci WHERE ci.cart_id = cart.id)')
      .getCount();

    const wallet = await AppDataSource.getRepository(Wallet).findOne({ where: { userId: id } });

    const recentOrders = await AppDataSource.getRepository(Order).find({
      where: { userId: id },
      order: { createdAt: 'DESC' },
      take: 5,
      select: ['id', 'orderNumber', 'status', 'total', 'currency', 'createdAt'],
    });

    return {
      id: user.id,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || address?.phone || null,
      avatarUrl: user.avatarUrl,
      gender: user.gender || null,
      dateOfBirth: user.dateOfBirth || null,
      country: address?.country || null,
      city: address?.city || null,
      language: user.preferredLanguage || 'ar',
      isActive: user.isActive,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt || null,
      wallet: {
        balance: wallet ? Number(wallet.balance) : 0,
        currency: wallet?.currency || 'YER',
        points: 0,
      },
      metrics: {
        ordersCount,
        totalSpent,
        averageOrderValue,
        cancelledOrders: Number(orderAgg?.cancelledOrders) || 0,
        returnedOrders: Number(orderAgg?.returnedOrders) || 0,
        lastOrderAt: orderAgg?.lastOrderAt ? new Date(orderAgg.lastOrderAt) : null,
        abandonedCarts,
      },
      recentOrders,
    };
  }

  async createCustomer(input: Record<string, unknown>): Promise<AdminCustomerSummary> {
    const firstName = typeof input.firstName === 'string' ? input.firstName.trim() : '';
    const lastName = typeof input.lastName === 'string' ? input.lastName.trim() : '';
    if (firstName.length < 2 || firstName.length > 100) {
      throw new ValidationError('الاسم الأول إجباري ويجب أن يكون بين حرفين و100 حرف');
    }
    if (lastName.length < 2 || lastName.length > 100) {
      throw new ValidationError('الاسم الأخير إجباري ويجب أن يكون بين حرفين و100 حرف');
    }

    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    if (!email || !EMAIL_RE.test(email) || email.length > 255) {
      throw new ValidationError('البريد الإلكتروني غير صالح');
    }

    const dialCode = typeof input.dialCode === 'string' && PHONE_COUNTRIES[input.dialCode] ? input.dialCode : '+966';
    const nationalNumber = typeof input.phone === 'string' ? input.phone.replace(/[\s-]/g, '') : '';
    if (!/^\d{6,12}$/.test(nationalNumber)) {
      throw new ValidationError('رقم الجوال إجباري ويجب أن يتكون من 6 إلى 12 رقماً');
    }
    const fullPhone = `${dialCode}${nationalNumber}`;

    const userRepo = AppDataSource.getRepository(User);
    const emailOwner = await userRepo
      .createQueryBuilder('user')
      .where('user.email = :email', { email })
      .withDeleted()
      .getOne();
    if (emailOwner) throw new ConflictError('البريد الإلكتروني مسجل مسبقاً');

    const phoneOwner = await userRepo
      .createQueryBuilder('user')
      .where('user.phone = :phone', { phone: fullPhone })
      .withDeleted()
      .getOne();
    if (phoneOwner) throw new ConflictError('رقم الجوال مسجل مسبقاً');

    let dateOfBirth: Date | null = null;
    if (input.dateOfBirth !== undefined && input.dateOfBirth !== null && input.dateOfBirth !== '') {
      const parsed = new Date(String(input.dateOfBirth));
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() > Date.now()) {
        throw new ValidationError('تاريخ الميلاد غير صالح');
      }
      dateOfBirth = parsed;
    }

    const gender = input.gender === 'female' ? 'female' : 'male';
    const customerGroup = typeof input.customerGroup === 'string' && CUSTOMER_GROUPS.has(input.customerGroup)
      ? input.customerGroup
      : 'general';

    if (input.password !== undefined && input.password !== null && input.password !== '') {
      if (typeof input.password !== 'string' || input.password.length < 8 || input.password.length > 128) {
        throw new ValidationError('كلمة المرور يجب أن تكون بين 8 و128 حرفاً');
      }
    }
    const passwordHash = await hashPassword(
      typeof input.password === 'string' && input.password ? input.password : generateRandomToken(24)
    );

    let skeyCustomerId: string | undefined;
    if (SKEY_ENABLED) {
      const skeyCustomer = await skeyDataService.createCustomer({
        email,
        firstName,
        lastName,
        phone: fullPhone,
        isActive: true,
        isVerified: false,
      });
      skeyCustomerId = skeyCustomer.id;
    }
    if (isSkeyProductionMode() && !skeyCustomerId) {
      throw new SkeyUnavailableError('Customer master record could not be created in Skey');
    }

    const countryInfo = PHONE_COUNTRIES[dialCode];
    const saved = await AppDataSource.transaction(async (manager) => {
      const user = await manager.getRepository(User).save(
        manager.getRepository(User).create({
          email,
          phone: fullPhone,
          passwordHash,
          firstName,
          lastName,
          dateOfBirth,
          gender,
          role: 'customer',
          isActive: true,
          isVerified: false,
          preferredLanguage: 'ar',
          preferredCurrency: 'YER',
          metadata: {
            customerGroup,
            ...(skeyCustomerId ? { skeyCustomerId } : {}),
          },
        } as Partial<User>)
      );

      await manager.getRepository(UserAddress).save(
        manager.getRepository(UserAddress).create({
          userId: user.id,
          type: 'home',
          label: 'Main Address',
          isDefault: true,
          recipientName: `${firstName} ${lastName}`,
          phone: fullPhone,
          country: countryInfo.country,
          countryCode: countryInfo.countryCode,
          city: 'غير محدد',
          streetAddress: 'غير محدد',
          isActive: true,
        } as Partial<UserAddress>)
      );

      return user;
    });

    await invalidatePattern('customers:*');
    await invalidatePattern('customer-count*');

    return {
      id: saved.id,
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      email,
      phone: fullPhone,
      country: countryInfo.country,
      city: 'غير محدد',
      avatarUrl: saved.avatarUrl,
      isActive: true,
      ordersCount: 0,
      totalSpent: 0,
      lastOrderAt: null,
      createdAt: saved.createdAt,
    };
  }
}

export const adminCustomerService = new AdminCustomerService();
