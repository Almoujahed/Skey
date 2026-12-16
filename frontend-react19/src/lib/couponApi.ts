import { api } from './api'

export interface CouponLineInput {
  productId: string
  variantId?: string
  quantity: number
  expectedUnitPrice?: number
}

export interface CouponQuote {
  eligible: boolean
  reasonCode?: string
  reason?: string
  currency: string
  subtotal: number
  eligibleSubtotal: number
  thresholdAmount: number
  thresholdCurrency: string
  thresholdSubtotal: number
  remainingAmount: number
  exchangeRate: number
  discountCurrency: string
  itemDiscount: number
  deliveryDiscount: number
  discount: number
  deliveryFee: number
  total: number
  priceMismatches?: Array<{ productId: string; expected: number; current: number }>
  coupon: {
    id: string
    code: string
    name: string
    discountType: 'percentage' | 'fixed_amount'
    discountValue: number
    freeDelivery: boolean
  }
}

export interface AdminCoupon {
  id: string
  code: string
  name: string
  description?: string
  discountType: 'percentage' | 'fixed_amount'
  discountValue: number
  minOrderAmount?: number
  maxDiscountAmount?: number
  maxUses?: number
  usesCount: number
  maxUsesPerUser?: number
  thresholdCurrency: string
  discountCurrency: string
  eligibleProductIds?: string[]
  eligibleCategoryIds?: string[]
  eligibleCustomerIds?: string[]
  isFirstOrderOnly: boolean
  freeDelivery: boolean
  isStackable: boolean
  startsAt?: string
  expiresAt: string
  isActive: boolean
  totalDiscount?: number
  redemptions?: number
}

export interface ExchangeRateRecord {
  id: string
  baseCurrency: string
  quoteCurrency: string
  rate: number
  isActive: boolean
}

export const quoteCoupon = async (code: string, items: CouponLineInput[]): Promise<CouponQuote> => {
  const { data } = await api.post<{ data: CouponQuote }>('/coupons/quote', { code, items })
  return data.data
}

export const listAdminCoupons = async (): Promise<AdminCoupon[]> => {
  const { data } = await api.get<{ data: AdminCoupon[] }>('/admin/coupons')
  return data.data
}

export const createAdminCoupon = async (payload: Record<string, unknown>): Promise<AdminCoupon> => {
  const { data } = await api.post<{ data: AdminCoupon }>('/admin/coupons', payload)
  return data.data
}

export const updateAdminCoupon = async (id: string, payload: Record<string, unknown>): Promise<AdminCoupon> => {
  const { data } = await api.patch<{ data: AdminCoupon }>(`/admin/coupons/${id}`, payload)
  return data.data
}

export const listExchangeRates = async (): Promise<ExchangeRateRecord[]> => {
  const { data } = await api.get<{ data: ExchangeRateRecord[] }>('/admin/coupons/exchange-rates')
  return data.data
}

export const upsertExchangeRate = async (payload: Record<string, unknown>): Promise<ExchangeRateRecord> => {
  const { data } = await api.put<{ data: ExchangeRateRecord }>('/admin/coupons/exchange-rates', payload)
  return data.data
}
