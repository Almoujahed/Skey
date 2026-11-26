import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { Wallet } from '../entities/wallet.entity';
import { WalletTransaction } from '../entities/wallet-transaction.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private walletTransactionRepository: Repository<WalletTransaction>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async processPayment(orderId: string, userId: string, paymentData: any): Promise<Payment> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');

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

    // Simulate payment processing
    await this.paymentRepository.update(savedPayment.id, {
      status: 'completed',
      providerTransactionId: `txn_${Date.now()}`,
      processedAt: new Date(),
    });

    // Update order payment status
    await this.orderRepository.update(orderId, { paymentStatus: 'paid' });

    return this.paymentRepository.findOne({ where: { id: savedPayment.id } });
  }

  async getWallet(userId: string): Promise<Wallet> {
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

  async getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
    const wallet = await this.getWallet(userId);
    return this.walletTransactionRepository.find({
      where: { walletId: wallet.id },
      order: { createdAt: 'DESC' },
    });
  }

  async addWalletBalance(userId: string, amount: number, description?: string): Promise<Wallet> {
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
}
