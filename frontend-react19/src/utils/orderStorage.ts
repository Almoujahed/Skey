import type { Order } from '../types'

const STORAGE_KEY = 'blinkit_orders_v1'

// In-memory fallback when localStorage is unavailable or full (e.g. due to
// large base64 product images filling the quota). This keeps checkout working.
let memoryFallback: Order[] | null = null

function dispatchUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('blinkit-orders-updated'))
  }
}

export function getStoredOrders(): Order[] {
  if (typeof window === 'undefined') return []

  // If we already fell back to memory, keep using it.
  if (memoryFallback) return memoryFallback

  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveStoredOrders(orders: Order[]): void {
  if (typeof window === 'undefined') return

  if (memoryFallback) {
    memoryFallback = orders
    dispatchUpdate()
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch (err) {
    // localStorage is likely full (QuotaExceededError). Fall back to memory so
    // the order confirmation never fails because of storage limits.
    console.warn('[orderStorage] localStorage write failed, falling back to memory:', err)
    memoryFallback = orders
  }

  dispatchUpdate()
}

export function addStoredOrder(order: Order): Order {
  const current = getStoredOrders()
  const next = [order, ...current.filter((item) => item.id !== order.id)]
  saveStoredOrders(next)
  return order
}

export function updateStoredOrder(order: Order): Order {
  const current = getStoredOrders()
  const next = current.map((item) => (item.id === order.id ? order : item))
  saveStoredOrders(next)
  return order
}

export function deleteStoredOrder(orderId: string): void {
  const current = getStoredOrders()
  saveStoredOrders(current.filter((item) => item.id !== orderId))
}
