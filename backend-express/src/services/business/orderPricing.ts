import { EntityManager } from 'typeorm';
import { Product } from '../../models/Product';
import { ProductVariant } from '../../models/ProductVariant';
import { NotFoundError } from '../../utils/errors';
import { roundMoney } from '../../config/currency';

export interface OrderPricingInput {
  productId: string;
  quantity: number;
  variantId?: string;
  expectedUnitPrice?: number;
}

export interface PricedOrderLine {
  product: Product;
  productId: string;
  variantId?: string;
  categoryId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

export const priceOrderItems = async (
  manager: EntityManager,
  items: OrderPricingInput[]
): Promise<{
  lines: PricedOrderLine[];
  subtotal: number;
  priceMismatches: Array<{ productId: string; expected: number; current: number }>;
}> => {
  const productRepository = manager.getRepository(Product);
  const variantRepository = manager.getRepository(ProductVariant);
  const lines: PricedOrderLine[] = [];
  const priceMismatches: Array<{ productId: string; expected: number; current: number }> = [];

  for (const item of items) {
    const product = await productRepository.findOne({
      where: { id: item.productId, isActive: true },
      relations: ['images'],
    });
    if (!product) throw new NotFoundError(`Product ${item.productId} not found`);

    let unitPrice = Number(product.salePrice || product.basePrice);
    if (item.variantId) {
      const variant = await variantRepository.findOne({ where: { id: item.variantId } });
      if (variant) unitPrice += Number((variant as any).priceAdjustment || 0);
    }
    unitPrice = roundMoney(unitPrice);
    const total = roundMoney(unitPrice * item.quantity);

    if (
      item.expectedUnitPrice !== undefined &&
      item.expectedUnitPrice !== null &&
      Number(item.expectedUnitPrice) !== unitPrice
    ) {
      priceMismatches.push({
        productId: item.productId,
        expected: Number(item.expectedUnitPrice),
        current: unitPrice,
      });
    }

    lines.push({
      product,
      productId: item.productId,
      variantId: item.variantId,
      categoryId: product.categoryId,
      name: product.name,
      image: product.images?.[0]?.imageUrl || '',
      unitPrice,
      quantity: item.quantity,
      total,
    });
  }

  return {
    lines,
    subtotal: roundMoney(lines.reduce((sum, line) => sum + line.total, 0)),
    priceMismatches,
  };
};
