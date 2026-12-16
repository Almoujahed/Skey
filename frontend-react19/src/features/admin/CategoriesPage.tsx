import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  Apple,
  Baby,
  Bath,
  Beef,
  Cookie,
  Croissant,
  Fish,
  Milk,
  Monitor,
  Package,
  Percent,
  Pill,
  Salad,
  Search,
  Snowflake,
  SprayCanIcon,
  Wine,
  X,
  Loader2,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useAdminCategories } from '../../hooks/useAdminCategories'
import type { Category } from '../../types'

const categoryIcons: Record<string, React.ElementType> = {
  'الفواكه': Apple,
  'الخضروات': Salad,
  'الألبان': Milk,
  'المخبوزات': Croissant,
  'اللحوم والدواجن': Beef,
  'المأكولات البحرية': Fish,
  'المجمدات': Snowflake,
  'المشروبات': Wine,
  'الوجبات الخفيفة': Cookie,
  'العناية الشخصية': Bath,
  'الجمال': SprayCanIcon,
  'الأدوية': Pill,
  'العناية بالطفل': Baby,
  'الإلكترونيات': Monitor,
  'العروض': Percent,
  'البقالة': Package,
  'البهارات': Package,
  'الحلويات': Cookie,
  'المنظفات': Bath,
}

const categoryColors: Record<string, { color: string; bgColor: string }> = {
  'الفواكه': { color: 'text-red-600', bgColor: 'bg-red-50' },
  'الخضروات': { color: 'text-green-600', bgColor: 'bg-green-50' },
  'الألبان': { color: 'text-blue-600', bgColor: 'bg-blue-50' },
  'المخبوزات': { color: 'text-amber-600', bgColor: 'bg-amber-50' },
  'اللحوم والدواجن': { color: 'text-rose-600', bgColor: 'bg-rose-50' },
  'المأكولات البحرية': { color: 'text-cyan-600', bgColor: 'bg-cyan-50' },
  'المجمدات': { color: 'text-sky-600', bgColor: 'bg-sky-50' },
  'المشروبات': { color: 'text-purple-600', bgColor: 'bg-purple-50' },
  'الوجبات الخفيفة': { color: 'text-orange-600', bgColor: 'bg-orange-50' },
  'العناية الشخصية': { color: 'text-teal-600', bgColor: 'bg-teal-50' },
  'الجمال': { color: 'text-pink-600', bgColor: 'bg-pink-50' },
  'الأدوية': { color: 'text-indigo-600', bgColor: 'bg-indigo-50' },
  'العناية بالطفل': { color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  'الإلكترونيات': { color: 'text-slate-600', bgColor: 'bg-slate-50' },
  'العروض': { color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
  'البقالة': { color: 'text-lime-600', bgColor: 'bg-lime-50' },
  'البهارات': { color: 'text-amber-700', bgColor: 'bg-amber-50' },
  'الحلويات': { color: 'text-pink-500', bgColor: 'bg-pink-50' },
  'المنظفات': { color: 'text-cyan-700', bgColor: 'bg-cyan-50' },
}

function getCategoryDisplay(category: Category) {
  const key = category.nameAr || category.name
  const Icon = categoryIcons[key] || Package
  const colors = categoryColors[key] || { color: 'text-gray-600', bgColor: 'bg-gray-50' }
  return { Icon, colors }
}

export default function CategoriesPage() {
  const { data: categories = [], isLoading, error } = useAdminCategories()

  const [search, setSearch] = useState('')

  const filteredCategories = categories.filter(
    (c) =>
      (c.nameAr || '').includes(search) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  )

  const activeCount = categories.filter((c) => c.isActive).length
  const inactiveCount = categories.filter((c) => !c.isActive).length

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-xl border border-red-200 p-6 text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span>فشل تحميل الفئات. يرجى إعادة المحاولة.</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">إدارة الفئات</h1>
              <p className="text-gray-500 mt-1 text-sm">
                إجمالي الفئات: <span className="font-semibold text-gray-900">{categories.length}</span> ·{' '}
                <span className="text-green-600">{activeCount} نشطة</span> ·{' '}
                <span className="text-gray-400">{inactiveCount} غير نشطة</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm"
        >
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث باسم الفئة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredCategories.length === 0 ? (
              <div className="col-span-full py-12 text-center">
                <div className="flex flex-col items-center gap-3">
                  <AlertCircle className="w-10 h-10 text-gray-300" />
                  <p className="text-gray-500 font-medium">لا توجد فئات مطابقة</p>
                  <button onClick={() => setSearch('')} className="text-orange-600 hover:text-orange-700 font-medium text-sm">
                    مسح البحث
                  </button>
                </div>
              </div>
            ) : (
              filteredCategories.map((category, index) => {
                const { Icon, colors } = getCategoryDisplay(category)
                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25, delay: index * 0.04 }}
                    className={cn(
                      'bg-white rounded-xl border p-5 transition-all hover:shadow-md',
                      category.isActive ? 'border-gray-200' : 'border-gray-200 opacity-70'
                    )}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center',
                          colors.bgColor
                        )}
                      >
                        <Icon className={cn('w-6 h-6', colors.color)} />
                      </div>
                    </div>

                    <h3 className="font-bold text-gray-900 text-lg mb-1">{category.nameAr || category.name}</h3>
                    <p className="text-sm text-gray-500 mb-4">{category.name}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">{category.productCount || 0}</span>
                        <span className="text-gray-400">منتج</span>
                      </div>
                    </div>
                  </motion.div>
                )
              })
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
