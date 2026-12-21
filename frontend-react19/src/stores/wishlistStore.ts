import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WishlistItem {
  id: string
  productId: string
  name: string
  nameAr?: string
  slug: string
  image: string
  basePrice: number
  salePrice?: number
}

interface WishlistState {
  items: WishlistItem[]
  addItem: (item: WishlistItem) => void
  removeItem: (id: string) => void
  toggleItem: (item: WishlistItem) => void
  clearWishlist: () => void
  isWishlisted: (id: string) => boolean
  getCount: () => number
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          if (state.items.find((i) => i.id === item.id)) return state
          return { items: [...state.items, item] }
        })
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }))
      },

      toggleItem: (item) => {
        const exists = get().items.find((i) => i.id === item.id)
        if (exists) {
          get().removeItem(item.id)
        } else {
          get().addItem(item)
        }
      },

      clearWishlist: () => set({ items: [] }),

      isWishlisted: (id) => {
        return get().items.some((i) => i.id === id)
      },

      getCount: () => {
        return get().items.length
      },
    }),
    {
      name: 'blinkit-wishlist',
    }
  )
)
