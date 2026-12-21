import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { getLocalOrders } from '../data/appFallback'
import { getStoredOrders, updateStoredOrder, deleteStoredOrder } from '../utils/orderStorage'
import type { Order, OrderStatus } from '../types'

const ADMIN_ORDERS_KEY = 'admin-orders'
const ORDERS_KEY = 'orders'

export interface AdminOrderFilters {
  status?: OrderStatus | ''
  search?: string
  page?: number
  limit?: number
}

function mergeOrders(base: Order[], override: Order[]): Order[] {
  const map = new Map(base.map((o) => [o.id, o]))
  override.forEach((o) => map.set(o.id, o))
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

function applyFilters(
  orders: Order[],
  status: OrderStatus | undefined,
  search: string | undefined
) {
  let filtered = status ? orders.filter((o) => o.status === status) : orders
  if (search) {
    const q = search.toLowerCase()
    filtered = filtered.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.user?.firstName?.toLowerCase().includes(q) ||
        o.user?.lastName?.toLowerCase().includes(q) ||
        o.user?.email?.toLowerCase().includes(q) ||
        o.user?.phone?.includes(q)
    )
  }
  return filtered
}

export function useAdminOrders(filters: AdminOrderFilters = {}) {
  const { status, search, page = 1, limit = 20 } = filters
  const queryClient = useQueryClient()

  useEffect(() => {
    const handle = () => queryClient.invalidateQueries({ queryKey: [ADMIN_ORDERS_KEY] })
    window.addEventListener('blinkit-orders-updated', handle)
    return () => window.removeEventListener('blinkit-orders-updated', handle)
  }, [queryClient])

  return useQuery({
    queryKey: [ADMIN_ORDERS_KEY, { status, search, page, limit }],
    queryFn: async () => {
      const storedOrders = getStoredOrders()
      const localFallback = storedOrders.length > 0 ? storedOrders : getLocalOrders(12)

      try {
        const params = new URLSearchParams()
        params.set('page', String(page))
        params.set('limit', String(limit))
        if (status) params.set('status', status)
        if (search) params.set('search', search)

        const { data } = await api.get<{ data: Order[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(
          `/admin/orders?${params.toString()}`
        )

        if (data.data && data.data.length > 0) {
          const merged = mergeOrders(localFallback, data.data)
          // Persist server orders locally so admin/customer stay in sync offline
          const storedOnly = getStoredOrders()
          const combinedStored = mergeOrders(storedOnly, data.data)
          // Avoid overwriting stored-only local orders, but keep server ones fresh
          localStorage.setItem('blinkit_orders_v1', JSON.stringify(combinedStored))
          const filtered = applyFilters(merged, status || undefined, search)
          const total = filtered.length
          const totalPages = Math.ceil(total / limit)
          const start = (page - 1) * limit
          const paginated = filtered.slice(start, start + limit)
          return { data: paginated, meta: { page, limit, total, totalPages } }
        }
      } catch {
        // Backend unavailable — use stored/local orders
      }

      const filtered = applyFilters(localFallback, status || undefined, search)
      const total = filtered.length
      const totalPages = Math.ceil(total / limit)
      const start = (page - 1) * limit
      const paginated = filtered.slice(start, start + limit)
      return { data: paginated, meta: { page, limit, total, totalPages } }
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: OrderStatus; notes?: string }) => {
      try {
        const { data } = await api.patch<{ data: Order }>(`/admin/orders/${id}/status`, { status, notes })
        if (data.data) {
          updateStoredOrder(data.data)
          return data.data
        }
      } catch {
        // Local fallback
      }

      const existing = getStoredOrders().find((o) => o.id === id)
      if (existing) {
        const updated: Order = { ...existing, status, notes, updatedAt: new Date().toISOString() }
        updateStoredOrder(updated)
        return updated
      }
      throw new Error('Order not found')
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_ORDERS_KEY] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
      queryClient.invalidateQueries({ queryKey: [ORDERS_KEY] })
      queryClient.invalidateQueries({ queryKey: [ORDERS_KEY, id] })
    },
  })
}

export function useDeleteOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await api.delete(`/admin/orders/${id}`)
      } catch {
        // Local fallback
      }
      deleteStoredOrder(id)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_ORDERS_KEY] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
      queryClient.invalidateQueries({ queryKey: [ORDERS_KEY] })
    },
  })
}
