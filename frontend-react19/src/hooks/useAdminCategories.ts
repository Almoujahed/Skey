import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { getLocalCategories } from '../data/appFallback'
import { getStoredCategories } from '../utils/categoryStorage'
import type { Category } from '../types'

const ADMIN_CATEGORIES_KEY = 'admin-categories'

function mergeCategories(base: Category[], override: Category[]): Category[] {
  const map = new Map(base.map((c) => [c.id, c]))
  override.forEach((c) => map.set(c.id, c))
  return Array.from(map.values())
}

export function useAdminCategories() {
  return useQuery({
    queryKey: [ADMIN_CATEGORIES_KEY],
    queryFn: async () => {
      const local = mergeCategories(getStoredCategories(), getLocalCategories())
      try {
        const { data } = await api.get<{ data: Category[] }>('/admin/categories')
        if (Array.isArray(data.data) && data.data.length > 0) {
          return mergeCategories(local, data.data)
        }
      } catch {
        // fall back to local + stored categories
      }
      return local
    },
  })
}
