import { User } from './user.entity';
export declare class UserPaymentMethod {
    id: string;
    user: User;
    userId: string;
    paymentType: string;
    provider: string;
    token: string;
    lastFour: string;
    expiryMonth: string;
    expiryYear: string;
    cardBrand: string;
    isDefault: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
