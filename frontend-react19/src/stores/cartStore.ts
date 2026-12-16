import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: string
  productId: string
  name: string
  nameAr?: string
  image: string
  price: number
  quantity: number
  variant?: {
    id: string
    name: string
    priceAdjustment: number
  }
}

interface CartState {
  items: CartItem[]
  isLoading: boolean
  couponCode: string
  setCouponCode: (code: string) => void
  clearCoupon: () => void
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getSubtotal: () => number
  getDeliveryFee: () => number
  getTotal: () => number
  // Keep old name for backward compatibility
  getTotalPrice: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      couponCode: '',
      setCouponCode: (code) => set({ couponCode: code.trim().toUpperCase() }),
      clearCoupon: () => set({ couponCode: '' }),

      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find((i) => i.id === item.id)
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
              ),
            }
          }
          return { items: [...state.items, { ...item, quantity: 1 }] }
        })
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }))
      },

      updateQuantity: (id, quantity) => {
        if (quantity < 1) {
          get().removeItem(id)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity } : i
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0)
      },

      getSubtotal: () => {
        return get().items.reduce((total, item) => {
          const variantPrice = item.variant?.priceAdjustment || 0
          return total + (item.price + variantPrice) * item.quantity
        }, 0)
      },

      getDeliveryFee: () => {
        const subtotal = get().getSubtotal()
        return subtotal > 25 ? 0 : 4.99
      },

      getTotal: () => {
        return get().getSubtotal() + get().getDeliveryFee()
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => {
          const variantPrice = item.variant?.priceAdjustment || 0
          return total + (item.price + variantPrice) * item.quantity
        }, 0)
      },
    }),
    {
      name: 'blinkit-cart',
    }
  )
)
