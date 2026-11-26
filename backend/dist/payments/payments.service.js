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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const payment_entity_1 = require("../entities/payment.entity");
const wallet_entity_1 = require("../entities/wallet.entity");
const wallet_transaction_entity_1 = require("../entities/wallet-transaction.entity");
const order_entity_1 = require("../entities/order.entity");
let PaymentsService = class PaymentsService {
    constructor(paymentRepository, walletRepository, walletTransactionRepository, orderRepository) {
        this.paymentRepository = paymentRepository;
        this.walletRepository = walletRepository;
        this.walletTransactionRepository = walletTransactionRepository;
        this.orderRepository = orderRepository;
    }
    async processPayment(orderId, userId, paymentData) {
        const order = await this.orderRepository.findOne({ where: { id: orderId } });
        if (!order)
            throw new Error('Order not found');
        const payment = this.paymentRepository.create({
            orderId,
            userId,
            amount: order.totalAmount,
            currency: 'SAR',
            paymentMethod: paymentData.method,
            provider: paymentData.provider || 'stripe',
            status: 'pending',
        });
        const savedPayment = await this.paymentRepository.save(payment);
        await this.paymentRepository.update(savedPayment.id, {
            status: 'completed',
            providerTransactionId: `txn_${Date.now()}`,
            processedAt: new Date(),
        });
        await this.orderRepository.update(orderId, { paymentStatus: 'paid' });
        return this.paymentRepository.findOne({ where: { id: savedPayment.id } });
    }
    async getWallet(userId) {
        let wallet = await this.walletRepository.findOne({
            where: { userId },
            relations: { user: true },
        });
        if (!wallet) {
            wallet = this.walletRepository.create({
                userId,
                balance: 0,
                currency: 'SAR',
            });
            wallet = await this.walletRepository.save(wallet);
        }
        return wallet;
    }
    async getWalletTransactions(userId) {
        const wallet = await this.getWallet(userId);
        return this.walletTransactionRepository.find({
            where: { walletId: wallet.id },
            order: { createdAt: 'DESC' },
        });
    }
    async addWalletBalance(userId, amount, description) {
        const wallet = await this.getWallet(userId);
        const newBalance = parseFloat(wallet.balance.toString()) + amount;
        await this.walletRepository.update(wallet.id, { balance: newBalance });
        const transaction = this.walletTransactionRepository.create({
            walletId: wallet.id,
            transactionType: 'credit',
            amount,
            balanceAfter: newBalance,
            description: description || 'Wallet top-up',
        });
        await this.walletTransactionRepository.save(transaction);
        return this.getWallet(userId);
    }
    async getPaymentStats() {
        const totalPayments = await this.paymentRepository.count();
        const totalRevenue = await this.paymentRepository
            .createQueryBuilder('payment')
            .select('SUM(payment.amount)', 'total')
            .where('payment.status = :status', { status: 'completed' })
            .getRawOne();
        const todayRevenue = await this.paymentRepository
            .createQueryBuilder('payment')
            .select('SUM(payment.amount)', 'total')
            .where('payment.status = :status', { status: 'completed' })
            .andWhere('DATE(payment.createdAt) = CURRENT_DATE')
            .getRawOne();
        const pendingPayments = await this.paymentRepository.count({
            where: { status: 'pending' },
        });
        return {
            totalPayments,
            totalRevenue: totalRevenue?.total || 0,
            todayRevenue: todayRevenue?.total || 0,
            pendingPayments,
        };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(1, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __param(2, (0, typeorm_1.InjectRepository)(wallet_transaction_entity_1.WalletTransaction)),
    __param(3, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map