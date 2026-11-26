import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';
import { Product } from '../entities/product.entity';
import { Payment } from '../entities/payment.entity';
import { Notification } from '../entities/notification.entity';
export declare class AdminService {
    private userRepository;
    private orderRepository;
    private productRepository;
    private paymentRepository;
    private notificationRepository;
    constructor(userRepository: Repository<User>, orderRepository: Repository<Order>, productRepository: Repository<Product>, paymentRepository: Repository<Payment>, notificationRepository: Repository<Notification>);
    getDashboardStats(): Promise<any>;
    getSalesChart(period?: string): Promise<any>;
    getTopProducts(limit?: number): Promise<any>;
    getRecentActivity(limit?: number): Promise<any>;
    getUserAnalytics(): Promise<any>;
    getSystemHealth(): Promise<any>;
}
