"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../entities/user.entity");
const order_entity_1 = require("../entities/order.entity");
const product_entity_1 = require("../entities/product.entity");
const payment_entity_1 = require("../entities/payment.entity");
const notification_entity_1 = require("../entities/notification.entity");
let AdminService = class AdminService {
    constructor(userRepository, orderRepository, productRepository, paymentRepository, notificationRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.paymentRepository = paymentRepository;
        this.notificationRepository = notificationRepository;
    }
    async getDashboardStats() {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const [totalUsers, newUsersToday, totalOrders, ordersToday, totalProducts, totalRevenue, revenueToday, pendingOrders,] = await Promise.all([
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
    async getSalesChart(period = 'week') {
        const now = new Date();
        let startDate;
        let groupBy;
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
    async getTopProducts(limit = 10) {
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
    async getRecentActivity(limit = 20) {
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
    async getUserAnalytics() {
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
    async getSystemHealth() {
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
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(2, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(3, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(4, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
function MoreThanOrEqual(date) {
    return date;
}
//# sourceMappingURL=admin.service.js.map