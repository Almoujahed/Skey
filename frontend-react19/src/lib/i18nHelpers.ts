export function getDisplayName<T extends { name?: string; nameAr?: string; nameEn?: string }>(
  item: T,
  lang: string
): string {
  if (lang === 'ar') {
    return item.nameAr || item.name || item.nameEn || ''
  }
  return item.nameEn || item.name || item.nameAr || ''
}

export function getCategoryDisplayName<T extends { name?: string; nameAr?: string; slug?: string }>(
  category: T,
  lang: string
): string {
  return getDisplayName(category, lang)
}
