import type { Category } from '../types'

const STORAGE_KEY = 'blinkit_categories_v1'

export function getStoredCategories(): Category[] {
  if (typeof window === 'undefined') return []
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
