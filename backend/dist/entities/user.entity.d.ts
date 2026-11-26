import { UserAddress } from './user-address.entity';
import { UserPaymentMethod } from './user-payment-method.entity';
export declare class User {
    id: string;
    email: string;
    phone: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    avatarUrl: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    isActive: boolean;
    lastLoginAt: Date;
    createdAt: Date;
    updatedAt: Date;
    addresses: UserAddress[];
    paymentMethods: UserPaymentMethod[];
}
