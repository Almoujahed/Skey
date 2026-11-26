import { Product } from './product.entity';
export declare class ProductImage {
    id: string;
    product: Product;
    productId: string;
    imageUrl: string;
    thumbnailUrl: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
    createdAt: Date;
}
