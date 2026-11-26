import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private paymentsService;
    constructor(paymentsService: PaymentsService);
    processPayment(req: any, orderId: string, paymentData: any): Promise<import("../entities/payment.entity").Payment>;
    getWallet(req: any): Promise<import("../entities/wallet.entity").Wallet>;
    getWalletTransactions(req: any): Promise<import("../entities/wallet-transaction.entity").WalletTransaction[]>;
    addWalletBalance(req: any, body: {
        amount: number;
        description?: string;
    }): Promise<import("../entities/wallet.entity").Wallet>;
    getStats(): Promise<{
        totalPayments: number;
        totalRevenue: any;
        todayRevenue: any;
        pendingPayments: number;
    }>;
}
