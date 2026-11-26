import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(userId?: string): Promise<Order[]> {
    const query = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .orderBy('order.createdAt', 'DESC');

    if (userId) {
      query.where('order.userId = :userId', { userId });
    }

    return query.getMany();
  }

  async findById(id: string): Promise<Order | null> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: { items: { product: true }, deliveryAddress: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findByOrderNumber(orderNumber: string): Promise<Order | null> {
    return this.orderRepository.findOne({
      where: { orderNumber },
      relations: { items: { product: true }, deliveryAddress: true },
    });
  }

  async createOrder(userId: string, orderData: any): Promise<Order> {
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    const order = this.orderRepository.create({
      ...orderData,
      userId,
      orderNumber,
      status: 'pending',
      paymentStatus: 'pending',
    });

    const savedOrder = await this.orderRepository.save(order);
    const orderId = (savedOrder as unknown as Order).id;

    // Create order items
    if (orderData.items) {
      const orderItems = orderData.items.map((item: any) =>
        this.orderItemRepository.create({
          orderId: orderId,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
        }),
      );
      await this.orderItemRepository.save(orderItems);
    }

    return this.findById(orderId);
  }

  async updateStatus(id: string, status: string, notes?: string): Promise<Order> {
    await this.orderRepository.update(id, { status, updatedAt: new Date() });
    return this.findById(id);
  }

  async cancelOrder(id: string): Promise<Order> {
    await this.orderRepository.update(id, { status: 'cancelled', updatedAt: new Date() });
    return this.findById(id);
  }

  // Cart operations
  async getCart(userId: string): Promise<Cart> {
    let cart = await this.cartRepository.findOne({
      where: { userId, status: 'active' },
      relations: { items: { product: true } },
    });

    if (!cart) {
      cart = this.cartRepository.create({
        userId,
        status: 'active',
      });
      cart = await this.cartRepository.save(cart);
    }

    return cart;
  }

  async addToCart(userId: string, itemData: any): Promise<Cart> {
    const cart = await this.getCart(userId);
    
    const existingItem = await this.cartItemRepository.findOne({
      where: {
        cartId: cart.id,
        productId: itemData.productId,
        variantId: itemData.variantId || null,
      },
    });

    if (existingItem) {
      existingItem.quantity += itemData.quantity || 1;
      existingItem.totalPrice = existingItem.unitPrice * existingItem.quantity;
      await this.cartItemRepository.save(existingItem);
    } else {
      const product = await this.productRepository.findOne({
        where: { id: itemData.productId },
      });

      const cartItem = this.cartItemRepository.create({
        cartId: cart.id,
        productId: itemData.productId,
        variantId: itemData.variantId,
        quantity: itemData.quantity || 1,
        unitPrice: product.salePrice || product.basePrice,
        totalPrice: (product.salePrice || product.basePrice) * (itemData.quantity || 1),
      });
      await this.cartItemRepository.save(cartItem);
    }

    return this.getCart(userId);
  }

  async updateCartItem(userId: string, itemId: string, quantity: number): Promise<Cart> {
    const cart = await this.getCart(userId);
    const item = await this.cartItemRepository.findOne({
      where: { id: itemId, cartId: cart.id },
    });

    if (!item) throw new NotFoundException('Cart item not found');

    if (quantity <= 0) {
      await this.cartItemRepository.delete(itemId);
    } else {
      item.quantity = quantity;
      item.totalPrice = item.unitPrice * quantity;
      await this.cartItemRepository.save(item);
    }

    return this.getCart(userId);
  }

  async removeFromCart(userId: string, itemId: string): Promise<Cart> {
    const cart = await this.getCart(userId);
    await this.cartItemRepository.delete({ id: itemId, cartId: cart.id });
    return this.getCart(userId);
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.getCart(userId);
    await this.cartItemRepository.delete({ cartId: cart.id });
  }

  async getOrderStats() {
    const totalOrders = await this.orderRepository.count();
    const pendingOrders = await this.orderRepository.count({ where: { status: 'pending' } });
    const completedOrders = await this.orderRepository.count({ where: { status: 'delivered' } });
    const cancelledOrders = await this.orderRepository.count({ where: { status: 'cancelled' } });

    const revenue = await this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.totalAmount)', 'total')
      .where('order.status = :status', { status: 'delivered' })
      .getRawOne();

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue: revenue?.total || 0,
    };
  }
}
