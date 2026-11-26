import { Order } from './order.entity';
import { User } from './user.entity';
export declare class OrderStatusHistory {
    id: string;
    order: Order;
    orderId: string;
    status: string;
    previousStatus: string;
    changedBy: User;
    changedById: string;
    notes: string;
    metadata: Record<string, any>;
    createdAt: Date;
}
