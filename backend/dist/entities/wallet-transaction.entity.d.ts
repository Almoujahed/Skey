import { Wallet } from './wallet.entity';
export declare class WalletTransaction {
    id: string;
    wallet: Wallet;
    walletId: string;
    transactionType: string;
    amount: number;
    balanceAfter: number;
    referenceType: string;
    referenceId: string;
    description: string;
    createdAt: Date;
}
