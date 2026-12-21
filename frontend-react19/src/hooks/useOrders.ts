import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { addStoredOrder, getStoredOrders, updateStoredOrder } from '../utils/orderStorage'
import type { Order, Address } from '../types'

const ORDERS_KEY = 'orders'

export interface CreateOrderItemInput {
  productId: string
  quantity: number
  variantId?: string
  name: string
  nameAr?: string
  image: string
  price: number
  expectedUnitPrice?: number
}

export interface CreateOrderInput {
  items: CreateOrderItemInput[]
  addressId: string
  address: Address
  paymentMethod: string
  subtotal: number
  deliveryFee: number
  total: number
  couponCode?: string
  notes?: string
  deliverySlot?: string
  scheduledDate?: string
  scheduledTime?: string
  user?: {
    firstName?: string
    lastName?: string
    phone?: string
    email?: string
  }
}

export function useOrders() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const handle = () => queryClient.invalidateQueries({ queryKey: [ORDERS_KEY] })
    window.addEventListener('blinkit-orders-updated', handle)
    return () => window.removeEventListener('blinkit-orders-updated', handle)
  }, [queryClient])

  return useQuery({
    queryKey: [ORDERS_KEY],
    queryFn: async () => {
      try {
        const { data } = await api.get<{ data: Order[] }>('/orders')
        if (data?.data) {
          return data.data
        }
      } catch {
        // Backend unavailable — fall through to stored orders
      }
      return getStoredOrders()
    },
  })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: [ORDERS_KEY, id],
    queryFn: async () => {
      try {
        const { data } = await api.get<{ data: Order }>(`/orders/${id}`)
        if (data?.data) {
          return data.data
        }
      } catch {
        // Backend unavailable — fall through to stored order
      }
      return getStoredOrders().find((o) => o.id === id) || null
    },
    enabled: !!id,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (orderData: CreateOrderInput) => {
      const { data } = await api.post('/orders', orderData)
      if (!data.data) throw new Error('Order creation failed')
      addStoredOrder(data.data)
      return data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_KEY] })
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (orderId: string) => {
      try {
        const { data } = await api.patch(`/orders/${orderId}/cancel`)
        if (data.data) {
          updateStoredOrder(data.data)
          return data.data
        }
      } catch {
        // Local fallback
      }

      const existing = getStoredOrders().find((o) => o.id === orderId)
      if (existing) {
        const updated = { ...existing, status: 'cancelled' as const, updatedAt: new Date().toISOString() }
        updateStoredOrder(updated)
        return updated
      }
      return null
    },
    onSuccess: (_, orderId) => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_KEY] })
      queryClient.invalidateQueries({ queryKey: [ORDERS_KEY, orderId] })
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}
