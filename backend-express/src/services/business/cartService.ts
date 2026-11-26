import { AppDataSource } from '../../config/database';
import { ShoppingCart } from '../../models/ShoppingCart';
import { CartItem } from '../../models/CartItem';
import { ProductVariant } from '../../models/ProductVariant';
import { ValidationError, NotFoundError } from '../../utils/errors';
import { productService } from './productService';
import { inventoryService } from './inventoryService';

const cartRepo = () => AppDataSource.getRepository(ShoppingCart);
const cartItemRepo = () => AppDataSource.getRepository(CartItem);
const variantRepo = () => AppDataSource.getRepository(ProductVariant);

export interface AddToCartInput {
  userId: string;
  productId: string;
  quantity?: number;
  variantId?: string;
}

export interface UpdateCartItemInput {
  userId: string;
  itemId: string;
  quantity: number;
}

/**
 * Cart business service.
 *
 * Encapsulates cart operations. Product catalog reads are delegated to the
 * ProductService so they can be served from Skey when integration is enabled.
 */
export class CartService {
  async getCart(userId: string): Promise<ShoppingCart> {
    if (!userId) {
      throw new ValidationError('Authentication required');
    }

    let cart = await cartRepo().findOne({
      where: { userId },
      relations: ['items', 'items.product', 'items.product.images', 'items.variant'],
    });

    if (!cart) {
      cart = cartRepo().create({ userId, items: [] });
      await cartRepo().save(cart);
    }

    return cart;
  }

  async addToCart(input: AddToCartInput): Promise<ShoppingCart> {
    const { userId, productId, quantity = 1, variantId } = input;

    if (!userId) {
      throw new ValidationError('Authentication required');
    }

    if (!productId) {
      throw new ValidationError('Product ID is required');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ValidationError('Quantity must be an integer of at least 1');
    }

    const product = await productService.getProductDetails(productId);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    let price = Number(product.basePrice);
    if (product.salePrice) {
      price = Number(product.salePrice);
    }

    let variant = null;
    if (variantId) {
      variant = await variantRepo().findOne({ where: { id: variantId } });
      if (variant) {
        price += Number(variant.basePrice);
      }
    }

    let cart = await cartRepo().findOne({
      where: { userId },
      relations: ['items'],
    });

    if (!cart) {
      cart = cartRepo().create({ userId, items: [] });
      await cartRepo().save(cart);
    }

    const existingItem = cart.items.find(
      (item) => item.productId === productId && item.variantId === (variantId || null)
    );

    const available = await inventoryService.getAvailableStock(productId);
    const resultingQuantity = existingItem ? existingItem.quantity + quantity : quantity;
    if (resultingQuantity > available) {
      throw new ValidationError(
        `Insufficient stock for product "${product.name}": requested ${resultingQuantity}, available ${available}`
      );
    }

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.price = price;
      await cartItemRepo().save(existingItem);
    } else {
      const newItem = cartItemRepo().create({
        cartId: cart.id,
        productId,
        variantId: variantId || undefined,
        quantity,
        price,
      });
      await cartItemRepo().save(newItem);
    }

    const updatedCart = await cartRepo().findOne({
      where: { userId },
      relations: ['items', 'items.product', 'items.product.images', 'items.variant'],
    });

    if (!updatedCart) {
      throw new NotFoundError('Cart not found');
    }

    return updatedCart;
  }

  async updateCartItem(input: UpdateCartItemInput): Promise<ShoppingCart> {
    const { userId, itemId, quantity } = input;

    if (!userId) {
      throw new ValidationError('Authentication required');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ValidationError('Quantity must be an integer of at least 1');
    }

    const cart = await cartRepo().findOne({
      where: { userId },
      relations: ['items'],
    });

    if (!cart) {
      throw new NotFoundError('Cart not found');
    }

    const item = cart.items.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundError('Cart item not found');
    }

    const available = await inventoryService.getAvailableStock(item.productId);
    if (quantity > available) {
      const product = await productService.getProductDetails(item.productId);
      throw new ValidationError(
        `Insufficient stock for product "${product?.name ?? item.productId}": requested ${quantity}, available ${available}`
      );
    }

    item.quantity = quantity;
    await cartItemRepo().save(item);

    const updatedCart = await cartRepo().findOne({
      where: { userId },
      relations: ['items', 'items.product', 'items.product.images', 'items.variant'],
    });

    if (!updatedCart) {
      throw new NotFoundError('Cart not found');
    }

    return updatedCart;
  }

  async removeFromCart(userId: string, itemId: string): Promise<ShoppingCart> {
    if (!userId) {
      throw new ValidationError('Authentication required');
    }

    const cart = await cartRepo().findOne({
      where: { userId },
      relations: ['items'],
    });

    if (!cart) {
      throw new NotFoundError('Cart not found');
    }

    const item = cart.items.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundError('Cart item not found');
    }

    await cartItemRepo().remove(item);

    const updatedCart = await cartRepo().findOne({
      where: { userId },
      relations: ['items', 'items.product', 'items.product.images', 'items.variant'],
    });

    if (!updatedCart) {
      throw new NotFoundError('Cart not found');
    }

    return updatedCart;
  }

  async clearCart(userId: string): Promise<void> {
    if (!userId) {
      throw new ValidationError('Authentication required');
    }

    const cart = await cartRepo().findOne({
      where: { userId },
      relations: ['items'],
    });

    if (cart && cart.items.length > 0) {
      await cartItemRepo().remove(cart.items);
    }
  }
}

export const cartService = new CartService();
