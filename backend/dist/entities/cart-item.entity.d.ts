import { Cart } from './cart.entity';
import { Product } from './product.entity';
import { ProductVariant } from './product-variant.entity';
export declare class CartItem {
    id: string;
    cart: Cart;
    cartId: string;
    product: Product;
    productId: string;
    variant: ProductVariant;
    variantId: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    addedAt: Date;
}
