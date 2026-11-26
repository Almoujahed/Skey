import { User } from './user.entity';
export declare class Wallet {
    id: string;
    user: User;
    userId: string;
    balance: number;
    currency: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
