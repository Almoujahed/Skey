import { skeyDataService } from '../skeyDataService';
import type { SkeyProduct, SkeyProductFilter } from '../../types/skey';

const isOnSale = (product: SkeyProduct): boolean =>
  product.salePrice !== null &&
  product.salePrice !== undefined &&
  Number(product.salePrice) < Number(product.basePrice);

const toOfferItem = (product: SkeyProduct) => {
  const basePrice = Number(product.basePrice);
  const salePrice = Number(product.salePrice);
  const discountPercentage = Math.round(((basePrice - salePrice) / basePrice) * 100);
  return { ...product, discountPercentage };
};

/**
 * Product business service.
 *
 * Handles product catalog and offer business operations by delegating to the
 * Skey data gateway. Products are read-only from the Skey Store local database.
 */
export class ProductService {
  async getProducts(filter: SkeyProductFilter): Promise<{ items: SkeyProduct[]; total: number }> {
    return skeyDataService.getProducts(filter);
  }

  async getProductsByCategoryId(
    categoryId: string,
    page = 1,
    limit = 24
  ): Promise<{ items: SkeyProduct[]; total: number }> {
    return skeyDataService.getProducts({ categoryId, page, limit });
  }

  async getProductsByCategoryIds(
    categoryIds: string[],
    page = 1,
    limit = 24
  ): Promise<{ items: SkeyProduct[]; total: number }> {
    return skeyDataService.getProducts({ categoryIds, page, limit });
  }

  async getProductBySlug(slug: string): Promise<SkeyProduct | null> {
    return skeyDataService.getProductBySlug(slug);
  }

  async getProductDetails(id: string): Promise<SkeyProduct | null> {
    return skeyDataService.getProductDetails(id);
  }

  async getProductById(id: string): Promise<SkeyProduct | null> {
    return skeyDataService.getProductById(id);
  }

  async searchProducts(term: string): Promise<SkeyProduct[]> {
    return skeyDataService.searchProducts(term);
  }

  async getProductPrice(productId: string): Promise<number> {
    return skeyDataService.getProductPrice(productId);
  }

  async getAvailableStock(productId: string): Promise<number> {
    return skeyDataService.getAvailableStock(productId);
  }

  async getProductCount(): Promise<number> {
    return skeyDataService.getProductCount();
  }

  private async fetchOnSaleProducts(maxItems: number, maxPages = 5): Promise<SkeyProduct[]> {
    const onSale: SkeyProduct[] = [];

    for (let page = 1; page <= maxPages; page++) {
      const { items: products } = await skeyDataService.getProducts({ page, limit: 50 });
      if (products.length === 0) break;

      const pageOnSale = products.filter(isOnSale);
      onSale.push(...pageOnSale);

      if (onSale.length >= maxItems) {
        return onSale.slice(0, maxItems);
      }

      // Last partial page means no more products
      if (products.length < 50) {
        break;
      }
    }

    return onSale;
  }

  async getOffers(): Promise<{ items: SkeyProduct[]; total: number }> {
    const products = await this.fetchOnSaleProducts(100);
    const items = products.map(toOfferItem);
    return { items, total: items.length };
  }

  async getFlashSale(): Promise<{ items: SkeyProduct[]; total: number }> {
    const products = await this.fetchOnSaleProducts(50);
    const items = products
      .map(toOfferItem)
      .sort((a, b) => b.discountPercentage - a.discountPercentage)
      .slice(0, 8);
    return { items, total: items.length };
  }
}

export const productService = new ProductService();
