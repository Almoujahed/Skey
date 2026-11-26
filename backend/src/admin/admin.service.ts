import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';
import { Product } from '../entities/product.entity';
import { Payment } from '../entities/payment.entity';
import { Notification } from '../entities/notification.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  async getDashboardStats(): Promise<any> {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      newUsersToday,
      totalOrders,
      ordersToday,
      totalProducts,
      totalRevenue,
      revenueToday,
      pendingOrders,
    ] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { createdAt: MoreThanOrEqual(startOfDay) } }),
      this.orderRepository.count(),
      this.orderRepository.count({ where: { createdAt: MoreThanOrEqual(startOfDay) } }),
      this.productRepository.count({ where: { isActive: true } }),
      this.paymentRepository
        .createQueryBuilder('payment')
        .select('SUM(payment.amount)', 'total')
        .where('payment.status = :status', { status: 'completed' })
        .getRawOne(),
      this.paymentRepository
        .createQueryBuilder('payment')
        .select('SUM(payment.amount)', 'total')
        .where('payment.status = :status', { status: 'completed' })
        .andWhere('payment.createdAt >= :startOfDay', { startOfDay })
        .getRawOne(),
      this.orderRepository.count({ where: { status: 'pending' } }),
    ]);

    return {
      users: {
        total: totalUsers,
        newToday: newUsersToday,
      },
      orders: {
        total: totalOrders,
        today: ordersToday,
        pending: pendingOrders,
      },
      products: {
        total: totalProducts,
      },
      revenue: {
        total: parseFloat(totalRevenue?.total || 0),
        today: parseFloat(revenueToday?.total || 0),
      },
    };
  }

  async getSalesChart(period: string = 'week'): Promise<any> {
    const now = new Date();
    let startDate: Date;
    let groupBy: string;

    switch (period) {
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        groupBy = 'hour';
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        groupBy = 'day';
        break;
      case 'year':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        groupBy = 'month';
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
    }

    const sales = await this.orderRepository
      .createQueryBuilder('order')
      .select(`DATE_TRUNC('${groupBy}', order.createdAt)`, 'date')
      .addSelect('SUM(order.totalAmount)', 'revenue')
      .addSelect('COUNT(*)', 'orders')
      .where('order.createdAt >= :startDate', { startDate })
      .andWhere('order.status = :status', { status: 'delivered' })
      .groupBy(`DATE_TRUNC('${groupBy}', order.createdAt)`)
      .orderBy('date', 'ASC')
      .getRawMany();

    return { period, groupBy, data: sales };
  }

  async getTopProducts(limit: number = 10): Promise<any> {
    return this.orderRepository
      .createQueryBuilder('order')
      .innerJoin('order.items', 'item')
      .innerJoin('item.product', 'product')
      .select('product.id', 'productId')
      .addSelect('product.name', 'productName')
      .addSelect('SUM(item.quantity)', 'totalSold')
      .addSelect('SUM(item.totalPrice)', 'totalRevenue')
      .where('order.status = :status', { status: 'delivered' })
      .groupBy('product.id')
      .addGroupBy('product.name')
      .orderBy('totalSold', 'DESC')
      .limit(limit)
      .getRawMany();
  }

  async getRecentActivity(limit: number = 20): Promise<any> {
    const recentOrders = await this.orderRepository.find({
      relations: { user: true, items: true },
      order: { createdAt: 'DESC' },
      take: limit,
    });

    const recentUsers = await this.userRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return {
      orders: recentOrders,
      users: recentUsers,
    };
  }

  async getUserAnalytics(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.count({ where: { isActive: true } });
    const newUsersThisMonth = await this.userRepository.count({
      where: { createdAt: MoreThanOrEqual(new Date(new Date().getFullYear(), new Date().getMonth(), 1)) },
    });

    return {
      totalUsers,
      activeUsers,
      newUsersThisMonth,
      retentionRate: totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0,
    };
  }

  async getSystemHealth(): Promise<any> {
    // Simulated system health metrics
    return {
      database: {
        status: 'healthy',
        connections: 15,
        maxConnections: 100,
        latency: '2ms',
      },
      api: {
        status: 'healthy',
        requestsPerMinute: 1200,
        errorRate: 0.1,
        avgResponseTime: '45ms',
      },
      cache: {
        status: 'healthy',
        hitRate: 85,
        memoryUsage: '60%',
      },
      queue: {
        status: 'healthy',
        pendingJobs: 12,
        processedJobs: 5000,
      },
    };
  }
}

// Helper function
function MoreThanOrEqual(date: Date) {
  return date;
}
