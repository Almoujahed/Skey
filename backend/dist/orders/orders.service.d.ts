import { Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Cart } from '../entities/cart.entity';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../entities/product.entity';
export declare class OrdersService {
    private orderRepository;
    private orderItemRepository;
    private cartRepository;
    private cartItemRepository;
    private productRepository;
    constructor(orderRepository: Repository<Order>, orderItemRepository: Repository<OrderItem>, cartRepository: Repository<Cart>, cartItemRepository: Repository<CartItem>, productRepository: Repository<Product>);
    findAll(userId?: string): Promise<Order[]>;
    findById(id: string): Promise<Order | null>;
    findByOrderNumber(orderNumber: string): Promise<Order | null>;
    createOrder(userId: string, orderData: any): Promise<Order>;
    updateStatus(id: string, status: string, notes?: string): Promise<Order>;
    cancelOrder(id: string): Promise<Order>;
    getCart(userId: string): Promise<Cart>;
    addToCart(userId: string, itemData: any): Promise<Cart>;
    updateCartItem(userId: string, itemId: string, quantity: number): Promise<Cart>;
    removeFromCart(userId: string, itemId: string): Promise<Cart>;
    clearCart(userId: string): Promise<void>;
    getOrderStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        completedOrders: number;
        cancelledOrders: number;
        totalRevenue: any;
    }>;
}
