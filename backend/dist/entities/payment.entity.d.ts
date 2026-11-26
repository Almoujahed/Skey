import { Order } from './order.entity';
import { User } from './user.entity';
export declare class Payment {
    id: string;
    order: Order;
    orderId: string;
    user: User;
    userId: string;
    amount: number;
    currency: string;
    paymentMethod: string;
    provider: string;
    providerTransactionId: string;
    status: string;
    metadata: Record<string, any>;
    errorMessage: string;
    processedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
