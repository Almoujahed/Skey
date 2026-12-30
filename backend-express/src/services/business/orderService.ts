import { AppDataSource } from '../../config/database';
import { In } from 'typeorm';
import { Order } from '../../models/Order';
import { User } from '../../models/User';
import { OrderItem } from '../../models/OrderItem';
import { OrderStatusHistory } from '../../models/OrderStatusHistory';
import { ShoppingCart } from '../../models/ShoppingCart';
import { CartItem } from '../../models/CartItem';
import { UserAddress } from '../../models/UserAddress';
import { Notification } from '../../models/Notification';
import { Payment } from '../../models/Payment';
import crypto from 'crypto';
import { ValidationError, NotFoundError, PriceChangedError, ConflictError, AppError } from '../../utils/errors';
import { SELECTABLE_PAYMENT_METHODS } from '../../config/paymentPolicy';
import { IdempotencyKey } from '../../models/IdempotencyKey';
import { deductStock, restoreStock, withStockLock, recordSale, voidSale } from './inventoryPort';
import { paymentService } from './paymentService';
import { STORE_BASE_CURRENCY, calculateDeliveryFee, roundMoney } from '../../config/currency';
import { priceOrderItems } from './orderPricing';
import { couponService } from './couponService';

const orderRepo = () => AppDataSource.getRepository(Order);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const assertOrderUuid = (id: unknown): string => {
  const v = String(id || '');
  if (!UUID_RE.test(v)) throw new NotFoundError('Order');
  return v;
};

// The embedded order.user relation is the full User entity; strip credential
// fields before the order is serialized into any API response. Database and
// entity behavior are unchanged — this only affects outgoing JSON.
const sanitizeOrderUser = (order: Order): Order => {
  const user: any = order.user as any;
  if (user) {
    delete user.passwordHash;
  }
  for (const item of order.items ?? []) {
    const product: any = (item as any).product;
    if (product) {
      delete product.costPrice;
    }
  }
  return order;
};

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

export const VALID_ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
];

/**
 * Allowed forward lifecycle transitions. Terminal states (cancelled/returned)
 * never reopen; a same-status request is an idempotent no-op. Stock is never
 * deducted again on status changes — only restored once on cancel/return.
 */
export const ALLOWED_ORDER_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

export const getAllowedNextStatuses = (status: string): string[] =>
  [...(ALLOWED_ORDER_TRANSITIONS[status] ?? [])];

// Payment methods with real, defined system behavior. Only cash on delivery
// is supported: the order is created with paymentStatus 'pending' and money
// is collected on delivery. No online payment gateway or webhook is
// integrated, so accepting any other method would record an unverified
// payment as paid.
// Acceptable methods come from the payment policy (SKEY STORE PAYMENT
// POLICY) — today that is cash-on-delivery only; electronic methods stay
// rejected until their status flips to 'enabled'.
export const SUPPORTED_PAYMENT_METHODS: string[] = [...SELECTABLE_PAYMENT_METHODS];

export interface AdminCreateOrderInput {
  userId: string;
  addressId?: string;
  address?: {
    recipientName?: string;
    phone?: string;
    region?: string;
    city: string;
    subCity?: string;
    streetAddress: string;
    buildingName?: string;
    shortAddressCode?: string;
    postalCode?: string;
    deliveryInstructions?: string;
    latitude?: number;
    longitude?: number;
  };
  items: OrderItemInput[];
  deliveryMethod?: 'shipping' | 'no_shipping' | 'pickup';
  freeDelivery?: boolean;
  deliveryFee?: number;
  shippingCompany?: string;
  paymentStatus?: 'pending' | 'paid';
  paymentMethod?: 'cash' | 'bank_transfer' | 'external';
  codFee?: number;
  notes?: string;
}

export const ADMIN_ORDER_FACETS = [
  'all',
  'deleted',
  'pending_payment',
  'pending_review',
  'in_progress',
  'ready',
  'out_for_delivery',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
  'pending_return',
] as const;

export type AdminOrderFacet = (typeof ADMIN_ORDER_FACETS)[number];

const applyOrderFacet = (qb: any, facet?: string): void => {
  switch (facet) {
    case 'deleted':
      qb.where('order.deletedAt IS NOT NULL');
      break;
    case 'pending_payment':
      qb.andWhere("order.paymentStatus = 'pending' AND order.status NOT IN ('cancelled', 'returned')");
      break;
    case 'pending_review':
      qb.andWhere("order.status = 'pending'");
      break;
    case 'in_progress':
      qb.andWhere("order.status = 'confirmed'");
      break;
    case 'ready':
      qb.andWhere("order.status = 'processing'");
      break;
    case 'out_for_delivery':
      qb.andWhere(
        "order.status = 'shipped' AND EXISTS (SELECT 1 FROM driver_assignments da WHERE da.order_id = order.id AND da.status IN ('picked_up', 'in_transit'))"
      );
      break;
    case 'shipped':
      qb.andWhere("order.status = 'shipped'");
      break;
    case 'delivered':
      qb.andWhere("order.status = 'delivered'");
      break;
    case 'cancelled':
      qb.andWhere("order.status = 'cancelled'");
      break;
    case 'returned':
      qb.andWhere("order.status = 'returned'");
      break;
    case 'pending_return':
      qb.andWhere("order.status = 'delivered' AND order.paymentStatus = 'refunded'");
      break;
    default:
      break;
  }
};

export interface OrderItemInput {
  productId: string;
  quantity: number;
  variantId?: string;
  /**
   * Optional price the client saw when adding the item. Used ONLY to detect
   * price changes (409 PRICE_CHANGED) — the charged price is always computed
   * server-side from the current product record, never from this value.
   */
  expectedUnitPrice?: number;
}

export interface CreateOrderInput {
  userId: string;
  addressId: string;
  paymentMethod: string;
  items: OrderItemInput[];
  couponCode?: string;
  notes?: string;
  /**
   * Optional client-generated idempotency key (Idempotency-Key header).
   * Replays with the same key + payload return the original order; the same
   * key with a different payload is rejected (409). Safe against double
   * submits and network retries.
   */
  idempotencyKey?: string;
}

export interface UpdateOrderStatusInput {
  id: string;
  status: string;
  notes?: string;
  adminId?: string;
}

/**
 * Order business service.
 *
 * Encapsulates order lifecycle and admin order management. Product catalog
 * reads are delegated to the ProductService so they can be served from Skey
 * when integration is enabled.
 */
export class OrderService {
  async getOrders(
    userId: string,
    options: { status?: string; page?: number; limit?: number } = {}
  ): Promise<{ orders: Order[]; total: number; page: number; limit: number; totalPages: number }> {
    const { status, page = 1, limit = 10 } = options;

    const queryBuilder = orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .where('order.userId = :userId', { userId })
      .andWhere('order.deletedAt IS NULL')
      .orderBy('order.createdAt', 'DESC');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await queryBuilder
      .skip(skip)
      .take(Number(limit))
      .getManyAndCount();

    return {
      orders,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  async getOrderById(userId: string, id: string): Promise<Order> {
    const order = await orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .leftJoinAndSelect('order.statusHistory', 'history')
      .where('order.id = :id', { id })
      .andWhere('order.userId = :userId', { userId })
      .getOne();

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    return order;
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const { userId, addressId, paymentMethod, couponCode, notes, items } = input;
    const idempotencyKey = input.idempotencyKey?.trim().slice(0, 128) || undefined;
    const requestHash = crypto
      .createHash('sha256')
      .update(JSON.stringify({ userId, addressId, paymentMethod, couponCode, notes, items }))
      .digest('hex');

    // Idempotent replay: same key + same payload → the original order.
    if (idempotencyKey) {
      const seen = await AppDataSource.getRepository(IdempotencyKey).findOne({
        where: { key: idempotencyKey, userId },
      });
      if (seen) {
        if (seen.requestHash !== requestHash) {
          throw new ConflictError('Idempotency key was already used with a different request');
        }
        const original = await orderRepo().findOne({ where: { id: seen.orderId } });
        if (original) return original;
      }
    }

    if (!items || items.length === 0) {
      throw new ValidationError('Order items are required');
    }

    if (!addressId) {
      throw new ValidationError('Delivery address is required');
    }

    if (!paymentMethod) {
      throw new ValidationError('Payment method is required');
    }

    if (!SUPPORTED_PAYMENT_METHODS.includes(paymentMethod)) {
      throw new ValidationError(
        `Unsupported payment method "${paymentMethod}". Supported methods: ${SUPPORTED_PAYMENT_METHODS.join(', ')}`
      );
    }

    const invalidQuantityItems = items.filter(
      (item) => !Number.isInteger(item.quantity) || item.quantity < 1
    );
    if (invalidQuantityItems.length > 0) {
      throw new ValidationError(
        `Invalid quantity for items: ${invalidQuantityItems
          .map((item) => item.productId)
          .join(', ')} (quantity must be an integer >= 1)`
      );
    }

    return withStockLock(() =>
      AppDataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const orderItemRepository = manager.getRepository(OrderItem);
      const orderHistoryRepository = manager.getRepository(OrderStatusHistory);
      const cartRepository = manager.getRepository(ShoppingCart);
      const cartItemRepository = manager.getRepository(CartItem);
      const addressRepository = manager.getRepository(UserAddress);
      const notificationRepository = manager.getRepository(Notification);

      const address = await addressRepository.findOne({ where: { id: addressId, userId } });
      if (!address) {
        throw new NotFoundError('Address not found');
      }

      const priced = await priceOrderItems(manager, items);
      const { lines, subtotal, priceMismatches } = priced;
      if (priceMismatches.length > 0) {
        throw new PriceChangedError(priceMismatches);
      }

      const deliveryFee = calculateDeliveryFee(subtotal);
      const couponEvaluation = couponCode
        ? await couponService.evaluate(manager, {
            userId,
            code: couponCode,
            lines,
            subtotal,
            deliveryFee,
            lock: true,
          })
        : null;
      if (couponEvaluation && !couponEvaluation.eligible) {
        throw new AppError(
          couponEvaluation.reason || 'Coupon is not eligible',
          400,
          couponEvaluation.reasonCode || 'COUPON_INELIGIBLE'
        );
      }

      const discount = couponEvaluation?.discount ?? 0;
      const total = roundMoney(subtotal + deliveryFee - discount);
      const orderItems = lines.map((line) =>
        orderItemRepository.create({
          productId: line.productId,
          variantId: line.variantId,
          name: line.name,
          image: line.image,
          price: line.unitPrice,
          quantity: line.quantity,
          total: line.total,
        })
      );
      const deductions = lines
        .map((line) => ({ productId: line.productId, quantity: line.quantity }))
        .sort((a, b) => a.productId.localeCompare(b.productId));

      for (const deduction of deductions) {
        await deductStock(manager, deduction.productId, deduction.quantity, { source: 'order.create' });
      }

      const order = orderRepository.create({
        orderNumber: generateOrderNumber(),
        userId,
        addressId,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod,
        subtotal,
        deliveryFee,
        discount,
        total,
        couponCode: couponEvaluation?.coupon.code,
        couponDiscount: couponEvaluation ? discount : undefined,
        currency: STORE_BASE_CURRENCY,
        eligibleSubtotal: couponEvaluation?.eligibleSubtotal ?? subtotal,
        thresholdCurrency: couponEvaluation?.thresholdCurrency ?? STORE_BASE_CURRENCY,
        exchangeRate: couponEvaluation?.exchangeRate ?? 1,
        discountCurrency: couponEvaluation?.discountCurrency ?? STORE_BASE_CURRENCY,
        couponSnapshot: couponEvaluation?.snapshot,
        deliveryNotes: notes,
        estimatedDelivery: new Date(Date.now() + 30 * 60 * 1000),
        items: orderItems,
      });

      await orderRepository.save(order);

      if (couponEvaluation) {
        await couponService.redeem(manager, couponEvaluation, order.id, userId);
      }

      await paymentService.createPaymentForOrder(manager, {
        orderId: order.id,
        method: paymentMethod === 'cash' ? 'cod' : paymentMethod,
        amount: Number(order.total),
        currency: order.currency,
        idempotencyKey: idempotencyKey ? `order-${idempotencyKey}` : undefined,
      });

      // Claim the idempotency key inside the transaction; a raced duplicate
      // hits the unique constraint and receives the original order instead.
      if (idempotencyKey) {
        try {
          await manager.getRepository(IdempotencyKey).save(
            manager.getRepository(IdempotencyKey).create({
              key: idempotencyKey,
              userId,
              requestHash,
              orderId: order.id,
            })
          );
        } catch (error: any) {
          const raced = await AppDataSource.getRepository(IdempotencyKey).findOne({
            where: { key: idempotencyKey, userId },
          });
          if (raced) {
            const original = await orderRepo().findOne({ where: { id: raced.orderId } });
            if (original) return original;
          }
          throw error;
        }
      }

      await orderHistoryRepository.save({
        orderId: order.id,
        status: 'pending',
        notes: 'Order placed successfully',
      });

      await notificationRepository.save({
        userId,
        title: 'Order Placed',
        message: `Your order #${order.orderNumber} has been placed successfully.`,
        type: 'order',
        data: { orderId: order.id, orderNumber: order.orderNumber },
        actionUrl: `/orders/${order.id}`,
      });

      const cart = await cartRepository.findOne({
        where: { userId },
        relations: ['items'],
      });
      if (cart) {
        await cartItemRepository.remove(cart.items);
      }

      return order;
      })
    );
  }

  async cancelOrder(userId: string, id: string): Promise<void> {
    const preview = await orderRepo().findOne({
      where: { id, userId },
    });

    if (!preview) {
      throw new NotFoundError('Order not found');
    }

    await withStockLock(() =>
      AppDataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const orderHistoryRepository = manager.getRepository(OrderStatusHistory);
      const notificationRepository = manager.getRepository(Notification);

      // Re-read with items and re-check the status inside the transaction:
      // concurrent cancellations can only pass this guard once, so stock is
      // restored exactly once.
      const order = await orderRepository.findOne({
        where: { id, userId },
        relations: ['items'],
      });
      if (!order) {
        throw new NotFoundError('Order not found');
      }

      if (order.status !== 'pending' && order.status !== 'confirmed') {
        throw new ValidationError('Order cannot be cancelled at this stage');
      }

      // Atomic guarded transition: the row cancels only if it is still
      // pending/confirmed at update time. A raced concurrent cancellation gets
      // affected=0 and its whole transaction aborts — stock is restored
      // exactly once.
      const cancelled = await orderRepository
        .createQueryBuilder()
        .update(Order)
        .set({ status: 'cancelled' })
        .where("id = :id AND status IN ('pending', 'confirmed')", { id: order.id })
        .execute();
      if (cancelled.affected !== 1) {
        throw new ValidationError('Order cannot be cancelled at this stage');
      }

      // Stock was committed at order creation — return it on cancellation.
      for (const item of order.items) {
        await restoreStock(manager, item.productId, item.quantity, { source: 'order.cancel', referenceId: order.id });
      }

      await couponService.releaseRedemptionForOrder(manager, order.id, 'order.cancelled');

      await orderHistoryRepository.save({
        orderId: order.id,
        status: 'cancelled',
        notes: 'Order cancelled by user',
      });

      await notificationRepository.save({
        userId,
        title: 'Order Cancelled',
        message: `Your order #${order.orderNumber} has been cancelled.`,
        type: 'order',
      });
      })
    );
  }

  async getOrderTracking(userId: string, id: string): Promise<{ order: Order; trackingSteps: any[] }> {
    const order = await orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.statusHistory', 'history')
      .leftJoinAndSelect('order.items', 'items')
      .where('order.id = :id', { id })
      .andWhere('order.userId = :userId', { userId })
      .getOne();

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    const trackingSteps = [
      { status: 'pending', label: 'Order Placed', description: 'Your order has been received' },
      { status: 'confirmed', label: 'Confirmed', description: 'Order confirmed by store' },
      { status: 'processing', label: 'Processing', description: 'Items are being prepared' },
      { status: 'shipped', label: 'Out for Delivery', description: 'Driver is on the way' },
      { status: 'delivered', label: 'Delivered', description: 'Order delivered successfully' },
    ];

    return { order, trackingSteps };
  }

  async getAdminOrders(
    options: {
      status?: string;
      facet?: string;
      search?: string;
      page?: number;
      limit?: number;
      customerId?: string;
      dateFrom?: string;
      dateTo?: string;
      sortBy?: string;
      sortOrder?: string;
    } = {}
  ): Promise<{
    orders: Order[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { status, facet, search, page = 1, limit = 20, customerId, dateFrom, dateTo, sortBy, sortOrder } = options;

    const queryBuilder = orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.statusHistory', 'history')
      .where('order.deletedAt IS NULL');

    // Facet filtering for the admin sidebar (all/deleted/pending_payment/...).
    if (facet === 'deleted') {
      queryBuilder.withDeleted();
    }
    applyOrderFacet(queryBuilder, facet);

    if (status && VALID_ORDER_STATUSES.includes(status as string)) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (customerId) {
      queryBuilder.andWhere('order.userId = :customerId', { customerId });
    }

    if (dateFrom) {
      queryBuilder.andWhere('order.createdAt >= :dateFrom', { dateFrom });
    }

    if (dateTo) {
      queryBuilder.andWhere('order.createdAt <= :dateTo', { dateTo });
    }

    if (search) {
      const term = `%${(search as string).toLowerCase()}%`;
      queryBuilder.andWhere(
        `(LOWER(order.orderNumber) LIKE :term OR LOWER(user.firstName) LIKE :term OR LOWER(user.lastName) LIKE :term OR LOWER(user.email) LIKE :term)`,
        { term }
      );
    }

    const sortableFields: Record<string, string> = {
      createdAt: 'order.createdAt',
      total: 'order.total',
      status: 'order.status',
      orderNumber: 'order.orderNumber',
    };
    const sortField = sortableFields[sortBy as string] || 'order.createdAt';
    const sortDirection = (sortOrder as string)?.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    queryBuilder.orderBy(sortField, sortDirection as 'ASC' | 'DESC');

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await queryBuilder
      .skip(skip)
      .take(Number(limit))
      .getManyAndCount();

    return {
      orders: orders.map(sanitizeOrderUser),
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  async getAdminOrderStatusCounts(): Promise<Record<AdminOrderFacet, number>> {
    const counts = Object.fromEntries(ADMIN_ORDER_FACETS.map((f) => [f, 0])) as Record<AdminOrderFacet, number>;

    const activeRows = await orderRepo()
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('order.deletedAt IS NULL')
      .groupBy('order.status')
      .getRawMany();

    for (const row of activeRows) {
      counts.all += Number(row.count) || 0;
    }
    const statusCount = (s: string): number => Number(activeRows.find((r) => r.status === s)?.count ?? 0);

    counts.pending_review = statusCount('pending');
    counts.in_progress = statusCount('confirmed');
    counts.ready = statusCount('processing');
    counts.shipped = statusCount('shipped');
    counts.delivered = statusCount('delivered');
    counts.cancelled = statusCount('cancelled');
    counts.returned = statusCount('returned');

    for (const facet of ['deleted', 'pending_payment', 'out_for_delivery', 'pending_return'] as const) {
      const qb = orderRepo().createQueryBuilder('order').where('order.deletedAt IS NULL');
      if (facet === 'deleted') qb.withDeleted();
      applyOrderFacet(qb, facet);
      counts[facet] = await qb.getCount();
    }

    return counts;
  }

  async getAdminOrderById(id: string): Promise<Order> {
    id = assertOrderUuid(id);
    const order = await orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.statusHistory', 'history')
      .where('order.id = :id', { id })
      .addOrderBy('history.createdAt', 'ASC')
      .addOrderBy('history.id', 'ASC')
      .getOne();

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    const safeOrder = sanitizeOrderUser(order);
    const history = [...(order.statusHistory ?? [])].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id.localeCompare(b.id)
    );
    const actorIds = [...new Set(history.map((h) => h.changedBy).filter((v): v is string => Boolean(v)))];
    const actors = actorIds.length > 0
      ? await AppDataSource.getRepository(User).find({ where: { id: In(actorIds) }, select: ['id', 'firstName', 'lastName', 'email'] })
      : [];
    const actorById = new Map(actors.map((u) => [u.id, u]));

    const timeline = history.map((entry, idx) => ({
      id: entry.id,
      status: entry.status,
      fromStatus: idx === 0 ? null : history[idx - 1].status,
      notes: entry.notes ?? null,
      changedBy: entry.changedBy ?? null,
      actor: entry.changedBy ? actorById.get(entry.changedBy) ?? null : null,
      createdAt: entry.createdAt,
    }));

    return Object.assign(safeOrder, {
      statusHistory: timeline,
      allowedNextStatuses: getAllowedNextStatuses(order.status),
    });
  }

  async updateOrderStatus(input: UpdateOrderStatusInput): Promise<Order> {
    input.id = assertOrderUuid(input.id);
    const { id, status, notes, adminId } = input;

    if (!status || !VALID_ORDER_STATUSES.includes(status)) {
      throw new ValidationError('Valid order status is required');
    }

    return withStockLock(() =>
      AppDataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const orderHistoryRepository = manager.getRepository(OrderStatusHistory);

      const order = await orderRepository.findOne({ where: { id }, relations: ['items'] });
      if (!order) {
        throw new NotFoundError('Order not found');
      }

      // Idempotent same-status request: no duplicate history row, no second
      // stock restoration, no duplicate sale count.
      if (order.status === status) {
        return order;
      }

      const nextAllowed = getAllowedNextStatuses(order.status);
      if (!nextAllowed.includes(status)) {
        throw new ConflictError(
          `Illegal order status transition: ${order.status} → ${status}. Allowed next: ${nextAllowed.join(', ') || 'none (terminal)'}`
        );
      }

      // Atomic status write: the row transitions only if it still holds the
      // status we read. Under a race the loser re-reads: same target →
      // idempotent no-op (all effect flags below stay false); different → 409.
      const setData: Record<string, unknown> = { status: status as any, updatedAt: new Date() };
      if (status === 'delivered') setData.deliveredAt = new Date();
      const transition = await orderRepository
        .createQueryBuilder()
        .update(Order)
        .set(setData)
        .where('id = :id AND status = :previous', { id, previous: order.status })
        .execute();

      let previousStatus = order.status;
      if (transition.affected !== 1) {
        const current = await orderRepository.findOne({ where: { id } });
        if (!current) throw new NotFoundError('Order not found');
        if (current.status !== status) {
          throw new ConflictError(
            `Order status changed concurrently to '${current.status}' — re-read and retry`
          );
        }
        previousStatus = current.status;
        order.deliveredAt = current.deliveredAt;
      }
      order.status = status as any;
      if (setData.deliveredAt) order.deliveredAt = setData.deliveredAt as Date;

      // Stock was committed at order creation — status transitions never
      // deduct. Restore exactly once on the first transition into
      // cancelled/returned; repeated transitions stay no-ops.
      const restoresStock =
        (status === 'cancelled' || status === 'returned') &&
        previousStatus !== 'cancelled' &&
        previousStatus !== 'returned';
      if (restoresStock) {
        for (const item of order.items) {
          await restoreStock(manager, item.productId, item.quantity, { source: `order.status.${status}`, referenceId: order.id });
        }
      }

      // Sales accounting — independent from stock. Count the sale on first
      // delivery (cash collected on delivery), reverse it if a delivered
      // order is later cancelled/returned. Status guards make both
      // idempotent: re-processing a delivery never double-counts.
      const firstDelivery = status === 'delivered' && previousStatus !== 'delivered';
      if (firstDelivery) {
        for (const item of order.items) {
          await recordSale(manager, item.productId, item.quantity);
        }
      }
      const saleReversed =
        previousStatus === 'delivered' && (status === 'cancelled' || status === 'returned');
      if (saleReversed) {
        for (const item of order.items) {
          await voidSale(manager, item.productId, item.quantity);
        }
      }

      const lastHistory = await orderHistoryRepository.findOne({
        where: { orderId: order.id },
        order: { createdAt: 'DESC', id: 'DESC' },
      });
      const lastTs = lastHistory ? new Date(lastHistory.createdAt).getTime() : 0;
      const createdAt = new Date(Math.max(Date.now(), lastTs + 1));

      await orderHistoryRepository.save({
        orderId: order.id,
        status,
        notes: notes || `Order status updated from ${previousStatus} to ${status}`,
        changedBy: adminId,
        createdAt,
      });

      return order;
      })
    );
  }

  async deleteOrder(id: string): Promise<void> {
    id = assertOrderUuid(id);
    const order = await orderRepo().findOne({ where: { id } });
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    // Stock safety: soft-deleting an order whose stock is still committed
    // would hide the order while its deduction leaks forever. Open orders
    // must be cancelled/returned first (restores stock exactly once);
    // delivered orders are completed sales and cancelled/returned orders
    // already had their stock resolved — all three are safe to delete.
    const OPEN_STATUSES = ['pending', 'confirmed', 'processing', 'shipped'];
    if (OPEN_STATUSES.includes(order.status)) {
      throw new ValidationError(
        'Order cannot be deleted while its stock is committed. Cancel or return it first — that restores the stock exactly once.'
      );
    }

    await orderRepo().softDelete(id);
  }

  async adminCreateOrder(adminId: string, input: AdminCreateOrderInput): Promise<Order> {
    const {
      userId,
      addressId,
      address: addressInput,
      items,
      deliveryMethod = 'shipping',
      freeDelivery = false,
      deliveryFee: customDeliveryFee,
      shippingCompany,
      paymentStatus = 'pending',
      paymentMethod = 'cash',
      codFee: rawCodFee = 0,
      notes,
    } = input;

    if (!userId || typeof userId !== 'string') {
      throw new ValidationError('Customer (userId) is required');
    }
    if (!items || items.length === 0) {
      throw new ValidationError('Order items are required');
    }
    if (!['shipping', 'no_shipping', 'pickup'].includes(deliveryMethod)) {
      throw new ValidationError('Invalid deliveryMethod');
    }
    if (!['pending', 'paid'].includes(paymentStatus)) {
      throw new ValidationError('Invalid paymentStatus');
    }
    if (!['cash', 'bank_transfer', 'external'].includes(paymentMethod)) {
      throw new ValidationError('Invalid paymentMethod');
    }
    const codFee = paymentMethod === 'cash' ? Number(rawCodFee) || 0 : 0;
    if (codFee < 0 || (customDeliveryFee !== undefined && Number(customDeliveryFee) < 0)) {
      throw new ValidationError('Fees cannot be negative');
    }

    return withStockLock(() =>
      AppDataSource.transaction(async (manager) => {
        const user = await manager.getRepository(User).findOne({ where: { id: userId } });
        if (!user || !user.isActive) {
          throw new NotFoundError('Customer not found or inactive');
        }

        let resolvedAddressId = addressId;
        if (resolvedAddressId) {
          const owned = await manager.getRepository(UserAddress).findOne({ where: { id: resolvedAddressId, userId } });
          if (!owned) throw new NotFoundError('Address not found for this customer');
        } else if (addressInput) {
          if (!addressInput.city?.trim() || !addressInput.streetAddress?.trim()) {
            throw new ValidationError('City and street address are required');
          }
          if (addressInput.postalCode && !/^\d{4}$/.test(addressInput.postalCode)) {
            throw new ValidationError('Ethiopian postal code must be exactly 4 digits');
          }
          const createdAddress = await manager.getRepository(UserAddress).save(
            manager.getRepository(UserAddress).create({
              userId,
              type: 'home',
              label: 'Delivery Address',
              isDefault: false,
              recipientName: addressInput.recipientName?.trim() || `${user.firstName} ${user.lastName}`.trim(),
              phone: addressInput.phone?.trim() || user.phone || '+251900000000',
              country: 'Ethiopia',
              countryCode: 'ET',
              city: addressInput.city.trim(),
              subCity: addressInput.subCity?.trim() || null,
              neighborhood: addressInput.region?.trim() || null,
              streetAddress: addressInput.streetAddress.trim(),
              buildingName: addressInput.buildingName?.trim() || null,
              landmark: addressInput.shortAddressCode?.trim().toUpperCase() || null,
              postalCode: addressInput.postalCode?.trim() || null,
              latitude: addressInput.latitude ?? null,
              longitude: addressInput.longitude ?? null,
              deliveryInstructions: addressInput.deliveryInstructions?.trim() || null,
              isActive: true,
            })
          );
          resolvedAddressId = createdAddress.id;
        } else {
          throw new ValidationError('Delivery address is required');
        }

        const priced = await priceOrderItems(manager, items);
        if (priced.priceMismatches.length > 0) {
          throw new PriceChangedError(priced.priceMismatches);
        }
        const { lines, subtotal } = priced;

        const shippingFee =
          freeDelivery || deliveryMethod !== 'shipping'
            ? 0
            : customDeliveryFee !== undefined
              ? roundMoney(Number(customDeliveryFee))
              : calculateDeliveryFee(subtotal);

        const totalDeliveryAndCod = roundMoney(shippingFee + codFee);
        const total = roundMoney(subtotal + totalDeliveryAndCod);
        const ledgerMethod = paymentMethod === 'cash' ? 'cod' : 'bank_transfer';
        const resolvedPaymentMethod = paymentMethod === 'external' ? 'bank_transfer' : paymentMethod;

        const deductions = lines
          .map((line) => ({ productId: line.productId, quantity: line.quantity }))
          .sort((a, b) => a.productId.localeCompare(b.productId));
        for (const deduction of deductions) {
          await deductStock(manager, deduction.productId, deduction.quantity, { source: 'admin.order.create' });
        }

        const metaNote = [
          `Created by admin (${adminId})`,
          `Delivery: ${deliveryMethod}${freeDelivery ? ' (free)' : ''}`,
          shippingCompany ? `Carrier: ${shippingCompany}` : null,
          codFee > 0 ? `COD fee: ${codFee}` : null,
          notes?.trim() || null,
        ]
          .filter(Boolean)
          .join(' | ');

        const order = await manager.getRepository(Order).save(
          manager.getRepository(Order).create({
            orderNumber: generateOrderNumber(),
            userId,
            addressId: resolvedAddressId,
            status: 'pending',
            paymentStatus,
            paymentMethod: resolvedPaymentMethod,
            subtotal,
            deliveryFee: totalDeliveryAndCod,
            discount: 0,
            tax: 0,
            total,
            currency: STORE_BASE_CURRENCY,
            eligibleSubtotal: subtotal,
            thresholdCurrency: STORE_BASE_CURRENCY,
            exchangeRate: 1,
            discountCurrency: STORE_BASE_CURRENCY,
            deliveryNotes: metaNote,
            estimatedDelivery: new Date(Date.now() + (deliveryMethod === 'pickup' ? 60 : 24 * 60) * 60 * 1000),
            items: lines.map((line) => ({
              productId: line.productId,
              variantId: line.variantId,
              name: line.name,
              image: line.image,
              price: line.unitPrice,
              quantity: line.quantity,
              total: line.total,
            })),
          })
        );

        const payment = await paymentService.createPaymentForOrder(manager, {
          orderId: order.id,
          method: ledgerMethod,
          amount: Number(order.total),
          currency: order.currency,
        });

        if (paymentStatus === 'paid' || paymentMethod === 'external') {
          await manager.getRepository(Payment).update(payment.id, {
            ...(paymentStatus === 'paid' ? { status: 'paid', verifiedBy: adminId, verifiedAt: new Date() } : {}),
            ...(paymentMethod === 'external' ? { provider: 'external' } : {}),
          });
        }

        await manager.getRepository(OrderStatusHistory).save({
          orderId: order.id,
          status: 'pending',
          notes: 'Order created by admin',
          changedBy: adminId,
        });

        await manager.getRepository(Notification).save({
          userId,
          title: 'Order Created',
          message: `Your order #${order.orderNumber} has been created successfully.`,
          type: 'order',
          data: { orderId: order.id, orderNumber: order.orderNumber },
          actionUrl: `/orders/${order.id}`,
        });

        return order;
      })
    );
  }

}

export const orderService = new OrderService();
