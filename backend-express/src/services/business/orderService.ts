import { AppDataSource } from '../../config/database';
import { Order } from '../../models/Order';
import { OrderItem } from '../../models/OrderItem';
import { OrderStatusHistory } from '../../models/OrderStatusHistory';
import { ProductVariant } from '../../models/ProductVariant';
import { ShoppingCart } from '../../models/ShoppingCart';
import { CartItem } from '../../models/CartItem';
import { UserAddress } from '../../models/UserAddress';
import { Notification } from '../../models/Notification';
import { ValidationError, NotFoundError } from '../../utils/errors';
import { productService } from './productService';
import { inventoryService } from './inventoryService';

const orderRepo = () => AppDataSource.getRepository(Order);
const orderHistoryRepo = () => AppDataSource.getRepository(OrderStatusHistory);
const notificationRepo = () => AppDataSource.getRepository(Notification);

// The embedded order.user relation is the full User entity; strip credential
// fields before the order is serialized into any API response. Database and
// entity behavior are unchanged — this only affects outgoing JSON.
const sanitizeOrderUser = (order: Order): Order => {
  const user: any = order.user as any;
  if (user) {
    delete user.passwordHash;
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

// Payment methods with real, defined system behavior. Only cash on delivery
// is supported: the order is created with paymentStatus 'pending' and money
// is collected on delivery. No online payment gateway or webhook is
// integrated, so accepting any other method would record an unverified
// payment as paid.
export const SUPPORTED_PAYMENT_METHODS = ['cash'];

export interface OrderItemInput {
  productId: string;
  quantity: number;
  variantId?: string;
}

export interface CreateOrderInput {
  userId: string;
  addressId: string;
  paymentMethod: string;
  items: OrderItemInput[];
  couponCode?: string;
  notes?: string;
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

    return AppDataSource.transaction(async (manager) => {
      const orderRepository = manager.getRepository(Order);
      const orderItemRepository = manager.getRepository(OrderItem);
      const orderHistoryRepository = manager.getRepository(OrderStatusHistory);
      const variantRepository = manager.getRepository(ProductVariant);
      const cartRepository = manager.getRepository(ShoppingCart);
      const cartItemRepository = manager.getRepository(CartItem);
      const addressRepository = manager.getRepository(UserAddress);
      const notificationRepository = manager.getRepository(Notification);

      const address = await addressRepository.findOne({ where: { id: addressId, userId } });
      if (!address) {
        throw new NotFoundError('Address not found');
      }

      let subtotal = 0;
      const orderItems: OrderItem[] = [];

      for (const item of items) {
        const product = await productService.getProductDetails(item.productId);
        if (!product) {
          throw new NotFoundError(`Product ${item.productId} not found`);
        }

        // Read-only stock check; this architecture does not deduct stock on order.
        const available = await inventoryService.getAvailableStock(item.productId);
        if (item.quantity > available) {
          throw new ValidationError(
            `Insufficient stock for product "${product.name}" (${item.productId}): requested ${item.quantity}, available ${available}`
          );
        }

        let price = Number(product.salePrice || product.basePrice);

        if (item.variantId) {
          const variant = await variantRepository.findOne({ where: { id: item.variantId } });
          if (variant) {
            price += Number((variant as any).priceAdjustment || 0);
          }
        }

        const total = price * item.quantity;
        subtotal += total;

        orderItems.push(
          orderItemRepository.create({
            productId: item.productId,
            variantId: item.variantId,
            name: product.name,
            image: product.images?.[0]?.imageUrl || '',
            price,
            quantity: item.quantity,
            total,
          })
        );
      }

      const deliveryFee = subtotal > 25 ? 0 : 4.99;
      let discount = 0;

      if (couponCode) {
        // TODO: Apply coupon logic
        discount = 0;
      }

      const total = subtotal + deliveryFee - discount;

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
        couponCode,
        deliveryNotes: notes,
        estimatedDelivery: new Date(Date.now() + 30 * 60 * 1000),
        items: orderItems,
      });

      await orderRepository.save(order);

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
    });
  }

  async cancelOrder(userId: string, id: string): Promise<void> {
    const order = await orderRepo().findOne({
      where: { id, userId },
    });

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.status !== 'pending' && order.status !== 'confirmed') {
      throw new ValidationError('Order cannot be cancelled at this stage');
    }

    order.status = 'cancelled';
    await orderRepo().save(order);

    await orderHistoryRepo().save({
      orderId: order.id,
      status: 'cancelled',
      notes: 'Order cancelled by user',
    });

    await notificationRepo().save({
      userId,
      title: 'Order Cancelled',
      message: `Your order #${order.orderNumber} has been cancelled.`,
      type: 'order',
    });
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
    const { status, search, page = 1, limit = 20, customerId, dateFrom, dateTo, sortBy, sortOrder } = options;

    const queryBuilder = orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.statusHistory', 'history')
      .where('order.deletedAt IS NULL');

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

  async getAdminOrderById(id: string): Promise<Order> {
    const order = await orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.statusHistory', 'history')
      .where('order.id = :id', { id })
      .getOne();

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    return sanitizeOrderUser(order);
  }

  async updateOrderStatus(input: UpdateOrderStatusInput): Promise<Order> {
    const { id, status, notes, adminId } = input;

    if (!status || !VALID_ORDER_STATUSES.includes(status)) {
      throw new ValidationError('Valid order status is required');
    }

    const order = await orderRepo().findOne({ where: { id } });
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    const previousStatus = order.status;
    order.status = status as any;

    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await orderRepo().save(order);

    await orderHistoryRepo().save({
      orderId: order.id,
      status,
      notes: notes || `Order status updated from ${previousStatus} to ${status}`,
      changedBy: adminId,
    });

    return order;
  }

  async deleteOrder(id: string): Promise<void> {
    const order = await orderRepo().findOne({ where: { id } });
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    await orderRepo().softDelete(id);
  }
}

export const orderService = new OrderService();
