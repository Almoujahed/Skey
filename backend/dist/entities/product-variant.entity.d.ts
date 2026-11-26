import { Product } from './product.entity';
export declare class ProductVariant {
    id: string;
    product: Product;
    productId: string;
    sku: string;
    name: string;
    options: Record<string, any>;
    priceAdjustment: number;
    weightKg: number;
    barcode: string;
    isActive: boolean;
    createdAt: Date;
}
