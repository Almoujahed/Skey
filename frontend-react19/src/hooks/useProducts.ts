import { useEffect } from 'react'
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import type { Product, Category, ApiResponse } from '../types'
import { products100 } from '../data/products100'
import { api } from '../lib/api'
import { getStoredProducts } from '../utils/productStorage'
import { getStoredCategories } from '../utils/categoryStorage'

function getCategoryId(categoryName: string): string {
  const map: Record<string, string> = {
    'الفواكه': 'fruits',
    'الخضروات': 'vegetables',
    'الألبان': 'dairy',
    'المخبوزات': 'bakery',
    'اللحوم والدواجن': 'meat',
    'المأكولات البحرية': 'seafood',
    'المجمدات': 'frozen',
    'الأطعمة المجمدة': 'frozen',
    'المشروبات': 'beverages',
    'الوجبات الخفيفة': 'snacks',
    'العناية الشخصية': 'personal-care',
    'المنظفات': 'cleaning',
    'البهارات': 'spices',
    'الحلويات': 'sweets',
    'الجمال': 'beauty',
    'الأدوية': 'pharmacy',
    'العناية بالطفل': 'baby-care',
    'الإلكترونيات': 'electronics',
    'العروض': 'offers',
    'الطلبات': 'orders',
    'المحفظة': 'wallet',
    'تتبع الطلب': 'track-order',
  }
  return map[categoryName] || 'groceries'
}

export const categoryFallbackImages: Record<string, string> = {
  fruits: '/images/categories/photo-1619566636858-adf3ef46400b.jpg',
  vegetables: '/images/categories/photo-1566385101042-1a0aa0c1268c.jpg',
  dairy: '/images/categories/photo-1563636619-e9143da7973b.jpg',
  bakery: '/images/categories/photo-1509440159596-0249088772ff.jpg',
  meat: '/images/categories/photo-1544025162-d76694265947.jpg',
  seafood: '/images/categories/photo-1565680018434-b513d5e5fd47.jpg',
  frozen: '/images/categories/photo-1627435601361-ec25f5b1d0e5.jpg',
  beverages: '/images/categories/photo-1622483767028-3f66f32aef97.jpg',
  snacks: '/images/categories/photo-1599599810769-bcde5a160d32.jpg',
  'personal-care': '/images/categories/photo-1556228720-195a672e8a03.jpg',
  cleaning: '/images/categories/photo-1563453392212-326f5e854473.jpg',
  spices: '/images/categories/photo-1596040033229-a9821ebd058d.jpg',
  sweets: '/images/categories/photo-1549007994-cb92caebd54b.jpg',
  beauty: '/images/categories/photo-1596462502278-27bfdc403348.jpg',
  pharmacy: '/images/categories/photo-1584308666744-24d5c474f2ae.jpg',
  'baby-care': '/images/categories/photo-1519689680058-324335c77eba.jpg',
  electronics: '/images/categories/photo-1498049794561-7780e7231661.jpg',
  groceries: '/images/grocery-category.jpg',
}

// Explicit real-product images for the current live offers.
// These take precedence over keyword/catalog heuristics so the most prominent
// offers always show an accurate, non-random photo.
const offerImageOverrides: Record<string, string> = {
  'white-eggs-30pc': '/images/offers/white-eggs-30pc.jpg',
  'white eggs 30pc': '/images/offers/white-eggs-30pc.jpg',
  'بيض أبيض 30 قطعة': '/images/offers/white-eggs-30pc.jpg',
  'detergent-powder-2-5kg': '/images/offers/laundry-detergent-2-5kg.jpg',
  'detergent powder 2.5kg': '/images/offers/laundry-detergent-2-5kg.jpg',
  'مسحوق غسيل 2.5 كجم': '/images/offers/laundry-detergent-2-5kg.jpg',
  'sunflower-oil-1-5l': '/images/offers/sunflower-oil-1-5l.jpg',
  'sunflower oil 1.5l': '/images/offers/sunflower-oil-1-5l.jpg',
  'زيت دوار الشمس 1.5 لتر': '/images/offers/sunflower-oil-1-5l.jpg',
  'basmati-rice-5kg': '/images/offers/basmati-rice-5kg.jpg',
  'basmati rice 5kg': '/images/offers/basmati-rice-5kg.jpg',
  'أرز بسمتي 5 كجم': '/images/offers/basmati-rice-5kg.jpg',
}

function getOfferImageOverride(product: Product): string | undefined {
  const keys = [product.slug, product.name?.toLowerCase?.(), product.nameAr].filter(
    (k): k is string => typeof k === 'string' && k.length > 0
  )
  for (const key of keys) {
    if (offerImageOverrides[key]) return offerImageOverrides[key]
  }
  return undefined
}

function isPlaceholderImage(url: string): boolean {
  if (!url) return true
  const lower = url.toLowerCase()
  return (
    lower.includes('placehold.co') ||
    lower.includes('picsum.photos') ||
    lower.includes('dummyimage.com') ||
    lower.includes('via.placeholder.com')
  )
}

/**
 * Normalize upload/image URLs so they always point to the configured API
 * backend. This fixes broken images when:
 * - The backend reports a different host/port than the one it is actually
 *   served from (common in local dev with multiple ports).
 * - The frontend is deployed separately from the backend (production).
 *
 * Rules:
 * - Empty URL -> empty string.
 * - Relative `/uploads/...` -> prepend VITE_API_URL origin if available.
 * - Absolute URL with `/uploads/...` -> rewrite origin to VITE_API_URL origin
 *   if available; otherwise strip to a relative path for the Vite proxy.
 * - Other relative paths and external URLs -> return as-is.
 */
function normalizeImageUrl(url: string): string {
  if (!url) return ''

  const apiBase = import.meta.env.VITE_API_URL as string | undefined
  let apiOrigin = ''
  if (apiBase?.startsWith('http')) {
    try {
      apiOrigin = new URL(apiBase).origin
    } catch {
      apiOrigin = ''
    }
  }

  // Relative uploads path: prepend API origin in production/separate-host
  // deployments; in dev the Vite proxy handles it when no origin is set.
  if (url.startsWith('/uploads/')) {
    return apiOrigin ? `${apiOrigin}${url}` : url
  }

  // Absolute URL: rewrite uploads to the configured API origin if available,
  // otherwise keep the absolute URL so the browser can load it directly.
  try {
    const parsed = new URL(url)
    if (parsed.pathname.startsWith('/uploads/')) {
      return apiOrigin ? `${apiOrigin}${parsed.pathname}${parsed.search}` : parsed.pathname
    }
  } catch {
    // Not a valid URL, return as-is.
  }

  return url
}

function normalizeBackendProduct(product: Product): Product {
  const normalizedImages =
    product.images && product.images.length > 0
      ? product.images
          .map((img: any, index: number) => ({
            id: img.id || `img-${product.id}-${index}`,
            url: normalizeImageUrl(img.url || img.imageUrl || ''),
            alt: img.alt || img.altText || product.name,
            altAr: img.altAr || img.altTextAr || product.nameAr || product.name,
            sortOrder: img.sortOrder ?? index,
            isPrimary: img.isPrimary ?? index === 0,
          }))
          .filter((img) => {
            if (!img.url || isPlaceholderImage(img.url)) return false
            // Demo product images in /images/products/ are unreliable and often
            // mismatched with the backend product name. Only trust real uploaded
            // images (/uploads/) or externally-hosted URLs.
            return !img.url.includes('/images/products/')
          })
      : []

  const offerOverride =
    normalizedImages.length === 0 ? getOfferImageOverride(product) : undefined
  const categorySlug = product.category?.slug || product.categoryId || 'groceries'

  return {
    ...product,
    categoryId: categorySlug,
    images:
      normalizedImages.length > 0
        ? normalizedImages
        : offerOverride
          ? [
              {
                id: `img-${product.id}`,
                url: offerOverride,
                alt: product.name,
                altAr: product.nameAr || product.name,
                sortOrder: 0,
                isPrimary: true,
              },
            ]
          : [
                {
                  id: `img-${product.id}`,
                  url: categoryFallbackImages[categorySlug] || categoryFallbackImages.groceries,
                  alt: product.name,
                  altAr: product.nameAr || product.name,
                  sortOrder: 0,
                  isPrimary: true,
                },
              ],
  }
}

function convertSingleProduct(p: (typeof products100)[number]): Product {
  const categorySlug = getCategoryId(p.category)
  return {
    id: String(p.id),
    sku: `SKU-${p.id}`,
    slug: p.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: p.nameEn,
    nameAr: p.nameAr,
    description: p.description || '',
    basePrice: p.price,
    salePrice: p.price * 0.9,
    unit: 'kg',
    isActive: p.status === 'Active',
    isFeatured: p.featured,
    isNew: p.id <= 20,
    tags: [p.category, p.nameEn.split(' ')[0]],
    categoryId: categorySlug,
    images: [
      {
        id: `img-${p.id}`,
        url: categoryFallbackImages[categorySlug] || categoryFallbackImages.groceries,
        alt: p.nameEn,
        altAr: p.nameAr,
        sortOrder: 0,
        isPrimary: true,
      },
    ],
    variants: [],
    averageRating: p.rating || 4.5,
    reviewCount: p.reviews || 0,
    stockQuantity: p.stock,
    createdAt: new Date().toISOString(),
  }
}

function convertProducts(): Product[] {
  const baseProducts: Product[] = products100.map(convertSingleProduct)

  const storedProducts = getStoredProducts()
  const mergedProducts = [...baseProducts]

  storedProducts.forEach((storedProduct) => {
    const existingIndex = mergedProducts.findIndex(
      (product) =>
        product.id === storedProduct.id ||
        product.slug === storedProduct.slug ||
        product.name === storedProduct.name ||
        product.nameAr === storedProduct.nameAr
    )
    if (existingIndex >= 0) {
      mergedProducts[existingIndex] = { ...mergedProducts[existingIndex], ...storedProduct }
    } else {
      mergedProducts.push(storedProduct)
    }
  })

  return mergedProducts
}

function getAllLocalProducts(): Product[] {
  return convertProducts().filter((p) => p.isActive)
}

const PRODUCTS_KEY = 'products'
const CATEGORIES_KEY = 'categories'

function mergeById<T extends { id: string }>(base: T[], override: T[]): T[] {
  const map = new Map(base.map((item) => [item.id, item]))
  override.forEach((item) => map.set(item.id, item))
  return Array.from(map.values())
}

// Static categories based on products100
const staticCategories: Category[] = [
  { id: 'groceries', name: 'Groceries', nameAr: 'البقالة', slug: 'groceries', sortOrder: 1, isActive: true, isFeatured: true },
  { id: 'fruits', name: 'Fruits', nameAr: 'الفواكه', slug: 'fruits', sortOrder: 2, isActive: true, isFeatured: true },
  { id: 'vegetables', name: 'Vegetables', nameAr: 'الخضروات', slug: 'vegetables', sortOrder: 3, isActive: true, isFeatured: true },
  { id: 'dairy', name: 'Dairy', nameAr: 'الألبان', slug: 'dairy', sortOrder: 4, isActive: true, isFeatured: true },
  { id: 'bakery', name: 'Bakery', nameAr: 'المخبوزات', slug: 'bakery', sortOrder: 5, isActive: true, isFeatured: true },
  { id: 'meat', name: 'Meat', nameAr: 'اللحوم والدواجن', slug: 'meat', sortOrder: 6, isActive: true, isFeatured: true },
  { id: 'seafood', name: 'Seafood', nameAr: 'المأكولات البحرية', slug: 'seafood', sortOrder: 7, isActive: true, isFeatured: true },
  { id: 'frozen', name: 'Frozen', nameAr: 'المجمدات', slug: 'frozen', sortOrder: 8, isActive: true, isFeatured: true },
  { id: 'beverages', name: 'Beverages', nameAr: 'المشروبات', slug: 'beverages', sortOrder: 9, isActive: true, isFeatured: true },
  { id: 'snacks', name: 'Snacks', nameAr: 'الوجبات الخفيفة', slug: 'snacks', sortOrder: 10, isActive: true, isFeatured: true },
  { id: 'personal-care', name: 'Personal Care', nameAr: 'العناية الشخصية', slug: 'personal-care', sortOrder: 11, isActive: true, isFeatured: true },
  { id: 'cleaning', name: 'Cleaning', nameAr: 'المنظفات', slug: 'cleaning', sortOrder: 12, isActive: true, isFeatured: true },
  { id: 'spices', name: 'Spices', nameAr: 'البهارات', slug: 'spices', sortOrder: 13, isActive: true, isFeatured: true },
  { id: 'sweets', name: 'Sweets', nameAr: 'الحلويات', slug: 'sweets', sortOrder: 14, isActive: true, isFeatured: true },
  { id: 'beauty', name: 'Beauty', nameAr: 'الجمال', slug: 'beauty', sortOrder: 15, isActive: true, isFeatured: true },
  { id: 'pharmacy', name: 'Pharmacy', nameAr: 'الأدوية', slug: 'pharmacy', sortOrder: 16, isActive: true, isFeatured: true },
  { id: 'baby-care', name: 'Baby Care', nameAr: 'العناية بالطفل', slug: 'baby-care', sortOrder: 17, isActive: true, isFeatured: true },
  { id: 'electronics', name: 'Electronics', nameAr: 'الإلكترونيات', slug: 'electronics', sortOrder: 18, isActive: true, isFeatured: true },
]

export function useCategories() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const handleCategoriesUpdated = () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORIES_KEY] })
    }

    window.addEventListener('blinkit-categories-updated', handleCategoriesUpdated)
    return () => window.removeEventListener('blinkit-categories-updated', handleCategoriesUpdated)
  }, [queryClient])

  return useQuery({
    queryKey: [CATEGORIES_KEY],
    queryFn: async () => {
      const storedCategories = getStoredCategories()
      const localCategories = mergeById(staticCategories, storedCategories)

      try {
        const { data: response } = await api.get<ApiResponse<Category[]>>('/categories')
        if (response.success && Array.isArray(response.data) && response.data.length > 0) {
          const backendCategories = response.data.filter((c) => c.isActive)
          return mergeById(localCategories, backendCategories).filter((c) => c.isActive)
        }
      } catch {
        // Backend unavailable — use static + stored categories
      }

      return localCategories.filter((c) => c.isActive)
    },
  })
}

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'popular' | string | undefined

function mapSortToBackend(sortBy: SortOption): { sortBy?: string; sortOrder?: 'asc' | 'desc' } | undefined {
  switch (sortBy) {
    case 'newest':
      return { sortBy: 'createdAt', sortOrder: 'desc' }
    case 'price_asc':
      return { sortBy: 'basePrice', sortOrder: 'asc' }
    case 'price_desc':
      return { sortBy: 'basePrice', sortOrder: 'desc' }
    case 'name_asc':
      return { sortBy: 'name', sortOrder: 'asc' }
    default:
      return undefined
  }
}

function sortProductsLocally(products: Product[], sortBy: SortOption): Product[] {
  const sorted = [...products]
  switch (sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => (a.salePrice || a.basePrice) - (b.salePrice || b.basePrice))
      break
    case 'price_desc':
      sorted.sort((a, b) => (b.salePrice || b.basePrice) - (a.salePrice || a.basePrice))
      break
    case 'rating':
      sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
      break
    case 'popular':
      sorted.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
      break
    case 'newest':
    default:
      sorted.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      break
  }
  return sorted
}

export function useProducts(params?: {
  category?: string
  search?: string
  isFeatured?: boolean
  isNew?: boolean
  sortBy?: string
  page?: number
  limit?: number
}) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const handleProductsUpdated = () => {
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_KEY] })
    }

    window.addEventListener('blinkit-products-updated', handleProductsUpdated)
    return () => window.removeEventListener('blinkit-products-updated', handleProductsUpdated)
  }, [queryClient])

  return useQuery({
    queryKey: [PRODUCTS_KEY, params],
    queryFn: async () => {
      const limit = Math.min(100, Math.max(1, params?.limit || 24))
      const page = Math.max(1, params?.page || 1)
      const backendSort = mapSortToBackend(params?.sortBy)
      const canUseBackendPagination = backendSort !== undefined || params?.sortBy === undefined

      if (canUseBackendPagination) {
        const queryParams = new URLSearchParams()
        queryParams.set('limit', String(limit))
        queryParams.set('page', String(page))
        if (params?.category) queryParams.set('category', params.category)
        if (params?.search) queryParams.set('search', params.search)
        if (params?.isFeatured) queryParams.set('isFeatured', 'true')
        if (params?.isNew) queryParams.set('isNew', 'true')
        if (backendSort) {
          queryParams.set('sortBy', backendSort.sortBy!)
          queryParams.set('sortOrder', backendSort.sortOrder!)
        }

        try {
          const { data: response } = await api.get<ApiResponse<Product[]>>(`/products?${queryParams.toString()}`)
          if (response.success && Array.isArray(response.data)) {
            return {
              items: response.data.map(normalizeBackendProduct),
              total: response.meta?.total ?? response.data.length,
            }
          }
        } catch {
          // Backend unavailable — fall through to local catalog
        }
      }

      let products = getAllLocalProducts()

      if (params?.category) {
        products = products.filter((p) => p.categoryId === params.category || p.category?.slug === params.category)
      }

      if (params?.search) {
        const q = params.search.toLowerCase()
        products = products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.nameAr && p.nameAr.includes(q)) ||
            p.tags.some((t: string) => t.includes(q))
        )
      }

      if (params?.isFeatured) {
        products = products.filter((p) => p.isFeatured)
      }

      if (params?.isNew) {
        products = products.filter((p) => p.isNew)
      }

      products = sortProductsLocally(products, params?.sortBy)
      const total = products.length
      const start = (page - 1) * limit
      return {
        items: products.slice(start, start + limit),
        total,
      }
    },
    placeholderData: keepPreviousData,
  })
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: [PRODUCTS_KEY, slug],
    queryFn: async () => {
      try {
        const { data: response } = await api.get<ApiResponse<Product>>(`/products/${slug}`)
        if (response.success && response.data) {
          return normalizeBackendProduct(response.data)
        }
      } catch {
        // Fallback to local catalog
      }

      const products = convertProducts()
      const product = products.find((p) => p.slug === slug)
      if (!product) throw new Error('Product not found')
      return product
    },
    enabled: !!slug,
  })
}

export function useFeaturedProducts() {
  return useProducts({ isFeatured: true, limit: 8 })
}

export function useNewArrivals() {
  return useProducts({ isNew: true, limit: 8 })
}

export type OfferProduct = Product & { discountPercentage: number }

export function useOffers() {
  return useQuery({
    queryKey: [PRODUCTS_KEY, 'offers'],
    queryFn: async () => {
      try {
        const { data: response } = await api.get<ApiResponse<{ items: OfferProduct[]; total: number }>>('/offers')
        if (response.success && response.data) {
          return {
            items: response.data.items.map(normalizeBackendProduct) as OfferProduct[],
            total: response.data.total,
          }
        }
      } catch {
        // Backend unavailable — fall through to local catalog
      }

      const products = getAllLocalProducts()
      const items: OfferProduct[] = products
        .filter((p) => p.salePrice && p.salePrice < p.basePrice)
        .map((p) => ({
          ...p,
          discountPercentage: Math.round(((p.basePrice - (p.salePrice || p.basePrice)) / p.basePrice) * 100),
        }))
      return { items, total: items.length }
    },
  })
}

export function useFlashSale() {
  return useQuery({
    queryKey: [PRODUCTS_KEY, 'flash-sale'],
    queryFn: async () => {
      try {
        const { data: response } = await api.get<ApiResponse<{ items: OfferProduct[]; total: number }>>('/offers/flash-sale')
        if (response.success && response.data) {
          return {
            items: response.data.items.map(normalizeBackendProduct) as OfferProduct[],
            total: response.data.total,
          }
        }
      } catch {
        // Backend unavailable — fall through to local catalog
      }

      const products = getAllLocalProducts()
      const items: OfferProduct[] = products
        .filter((p) => p.salePrice && p.salePrice < p.basePrice)
        .map((p) => ({
          ...p,
          discountPercentage: Math.round(((p.basePrice - (p.salePrice || p.basePrice)) / p.basePrice) * 100),
        }))
        .sort((a, b) => b.discountPercentage - a.discountPercentage)
        .slice(0, 8)
      return { items, total: items.length }
    },
  })
}
