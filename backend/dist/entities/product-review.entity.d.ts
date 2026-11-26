import { Product } from './product.entity';
import { User } from './user.entity';
export declare class ProductReview {
    id: string;
    product: Product;
    productId: string;
    user: User;
    userId: string;
    rating: number;
    title: string;
    comment: string;
    images: string[];
    isVerifiedPurchase: boolean;
    helpfulCount: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
