import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { Wallet } from '../entities/wallet.entity';
import { WalletTransaction } from '../entities/wallet-transaction.entity';
import { Order } from '../entities/order.entity';
export declare class PaymentsService {
    private paymentRepository;
    private walletRepository;
    private walletTransactionRepository;
    private orderRepository;
    constructor(paymentRepository: Repository<Payment>, walletRepository: Repository<Wallet>, walletTransactionRepository: Repository<WalletTransaction>, orderRepository: Repository<Order>);
    processPayment(orderId: string, userId: string, paymentData: any): Promise<Payment>;
    getWallet(userId: string): Promise<Wallet>;
    getWalletTransactions(userId: string): Promise<WalletTransaction[]>;
    addWalletBalance(userId: string, amount: number, description?: string): Promise<Wallet>;
    getPaymentStats(): Promise<{
        totalPayments: number;
        totalRevenue: any;
        todayRevenue: any;
        pendingPayments: number;
    }>;
}
