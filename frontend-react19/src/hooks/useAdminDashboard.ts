import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { getLocalDashboardStats } from '../data/appFallback'
import { getStoredOrders } from '../utils/orderStorage'
import { getStoredCategories } from '../utils/categoryStorage'
import type { Order } from '../types'

export interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  totalProducts: number
  totalCategories: number
  totalCustomers: number
  pendingOrders: number
  preparingOrders: number
  outForDelivery: number
  deliveredOrders: number
  cancelledOrders: number
  recentOrders: Order[]
  salesData: { day: string; value: number }[]
}

const DASHBOARD_KEY = 'admin-dashboard'

function isEmptyStats(stats: DashboardStats | undefined) {
  if (!stats) return true
  return (
    stats.totalOrders === 0 &&
    stats.totalProducts === 0 &&
    stats.totalCategories === 0 &&
    stats.recentOrders.length === 0
  )
}

function buildStatsFromStoredOrders(orders: Order[]): DashboardStats {
  const fallback = getLocalDashboardStats()
  const storedCategories = getStoredCategories()
  // Show total value of all active orders so offline/cash-on-delivery orders are visible too
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total), 0)

  const pendingOrders = orders.filter((o) => o.status === 'pending').length
  const preparingOrders = orders.filter((o) => o.status === 'confirmed' || o.status === 'processing').length
  const outForDelivery = orders.filter((o) => o.status === 'shipped').length
  const deliveredOrders = orders.filter((o) => o.status === 'delivered').length
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled').length

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().slice(0, 10)
  })

  const salesData = last7Days.map((day) => {
    const value = orders
      .filter((o) => o.createdAt.slice(0, 10) === day)
      .reduce((sum, o) => sum + Number(o.total), 0)
    return { day: day.slice(5), value }
  })

  return {
    totalOrders: orders.length,
    totalRevenue,
    totalProducts: fallback.totalProducts,
    totalCategories: storedCategories.length || fallback.totalCategories,
    totalCustomers: fallback.totalCustomers,
    pendingOrders,
    preparingOrders,
    outForDelivery,
    deliveredOrders,
    cancelledOrders,
    recentOrders: orders.slice(0, 5),
    salesData,
  }
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: [DASHBOARD_KEY],
    queryFn: async () => {
      const storedOrders = getStoredOrders()

      try {
        const { data } = await api.get<{ data: DashboardStats }>('/admin/dashboard/stats')
        const serverStats = data.data
        if (!isEmptyStats(serverStats)) {
          return serverStats
        }
      } catch {
        // Backend unavailable — build from stored/local orders
      }

      if (storedOrders.length > 0) {
        return buildStatsFromStoredOrders(storedOrders)
      }

      return getLocalDashboardStats()
    },
  })
}
