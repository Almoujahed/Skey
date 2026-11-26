import { User } from './user.entity';
import { CartItem } from './cart-item.entity';
export declare class Cart {
    id: string;
    user: User;
    userId: string;
    sessionId: string;
    status: string;
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    deliveryFee: number;
    total: number;
    itemCount: number;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
    items: CartItem[];
}
