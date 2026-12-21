export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'

export interface ApiResponse<T> {
  success: boolean
  data: T
  meta?: {
    page?: number
    limit?: number
    total?: number
    totalPages?: number
  }
  error?: {
    code?: string
    message?: string
  }
}

export interface ProductImage {
  id: string
  url: string
  imageUrl?: string
  alt?: string
  altAr?: string
  altText?: string
  altTextAr?: string
  sortOrder?: number
  isPrimary?: boolean
}

export interface ProductVariant {
  id: string
  name: string
  nameAr?: string
  priceAdjustment: number
  basePrice?: number
  stockQuantity?: number
  [key: string]: any
}

export interface Category {
  id: string
  name: string
  nameAr?: string
  slug: string
  description?: string
  icon?: string
  imageUrl?: string
  sortOrder?: number
  isActive: boolean
  isFeatured?: boolean
  parentId?: string | null
  productCount?: number
  [key: string]: any
}

export interface Product {
  id: string
  sku?: string
  name: string
  nameAr?: string
  slug: string
  description?: string
  basePrice: number
  salePrice?: number
  unit?: string
  isActive: boolean
  isFeatured?: boolean
  isNew?: boolean
  tags: string[]
  categoryId: string
  category?: Category
  images?: ProductImage[]
  variants?: ProductVariant[]
  averageRating: number
  reviewCount?: number
  stockQuantity?: number
  createdAt?: string
  nutritionFacts?: Record<string, string | number>
  [key: string]: any
}

export interface Address {
  id: string
  userId?: string
  label?: string
  city?: string
  subCity?: string
  streetAddress?: string
  buildingName?: string
  apartmentNumber?: string
  postalCode?: string
  country?: string
  phone?: string
  isDefault?: boolean
  createdAt?: string
  [key: string]: any
}

export interface OrderItem {
  id: string
  productId: string
  variantId?: string
  name: string
  image?: string
  price: number
  quantity: number
  total: number
}

export interface Order {
  id: string
  orderNumber: string
  status: OrderStatus
  paymentStatus?: 'pending' | 'paid' | 'completed' | 'failed' | 'refunded'
  items: OrderItem[]
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  address?: Address
  paymentMethod: string
  notes?: string
  estimatedDelivery?: string
  user?: {
    firstName?: string
    lastName?: string
    phone?: string
    email?: string
  }
  couponCode?: string
  couponDiscount?: number
  currency?: string
  eligibleSubtotal?: number
  thresholdCurrency?: string
  exchangeRate?: number
  createdAt: string
  updatedAt: string
  [key: string]: any
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'order' | 'promotion' | 'system' | 'delivery' | 'payment'
  isRead: boolean
  createdAt: string
  actionUrl?: string
  data?: Record<string, unknown>
  [key: string]: any
}
