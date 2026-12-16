import type { Product } from '../types'

const STORAGE_KEY = 'blinkit_products_v1'

function normalizeProduct(product: Partial<Product> & { id: string }): Product {
  return {
    id: product.id,
    sku: product.sku || `sku-${product.id}`,
    slug: product.slug || product.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `product-${product.id}`,
    name: product.name || '',
    nameAr: product.nameAr || '',
    description: product.description || '',
    descriptionAr: product.descriptionAr || '',
    basePrice: product.basePrice || 0,
    salePrice: product.salePrice,
    unit: product.unit || 'piece',
    isActive: product.isActive ?? true,
    isFeatured: product.isFeatured ?? false,
    isNew: product.isNew ?? false,
    tags: product.tags || [],
    categoryId: product.categoryId || 'groceries',
    images: product.images || [],
    variants: product.variants || [],
    averageRating: product.averageRating || 0,
    reviewCount: product.reviewCount || 0,
    stockQuantity: product.stockQuantity || 0,
    createdAt: product.createdAt || new Date().toISOString(),
  }
}

export function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') return []
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((item) => normalizeProduct(item))
  } catch {
    return []
  }
}
