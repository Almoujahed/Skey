import { Order } from './order.entity';
import { Product } from './product.entity';
import { ProductVariant } from './product-variant.entity';
import { User } from './user.entity';
export declare class OrderItem {
    id: string;
    order: Order;
    orderId: string;
    product: Product;
    productId: string;
    variant: ProductVariant;
    variantId: string;
    quantity: number;
    unitPrice: number;
    originalPrice: number;
    discountAmount: number;
    taxAmount: number;
    totalPrice: number;
    fulfillmentStatus: string;
    pickedAt: Date;
    pickedBy: User;
    createdAt: Date;
}
