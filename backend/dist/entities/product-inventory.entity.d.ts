import { Product } from './product.entity';
import { ProductVariant } from './product-variant.entity';
import { Warehouse } from './warehouse.entity';
export declare class ProductInventory {
    id: string;
    product: Product;
    productId: string;
    variant: ProductVariant;
    variantId: string;
    warehouse: Warehouse;
    warehouseId: string;
    quantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    reorderLevel: number;
    reorderQuantity: number;
    lastCountedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
