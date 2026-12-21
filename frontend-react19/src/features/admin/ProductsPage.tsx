import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  Package,
  AlertTriangle,
  X,
  Filter,
  Check,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAdminCategories } from '../../hooks/useAdminCategories';
import CachedImage from '../../components/CachedImage';

interface Product {
  id: number
  nameAr: string
  nameEn: string
  category: string
  price: number
  stock: number
  status: 'Active' | 'Inactive'
  featured: boolean
  image: string
}

const fallbackCategoryNames = [
  'الفواكه', 'الخضروات', 'الألبان', 'المخبوزات', 'اللحوم والدواجن',
  'المأكولات البحرية', 'المشروبات', 'الوجبات الخفيفة', 'العناية الشخصية',
  'المنظفات', 'الأطعمة المجمدة', 'البهارات', 'الحلويات'
]

export default function ProductsPage() {
  const { data: adminCategoriesData } = useAdminCategories()

  const categoryNames = useMemo(() => {
    const dynamic = (adminCategoriesData || [])
      .filter((c) => c.isActive !== false)
      .map((c) => c.nameAr || c.name)
      .filter(Boolean)
    return dynamic.length > 0 ? dynamic : fallbackCategoryNames
  }, [adminCategoriesData])

  const categories = useMemo(() => ['الكل', ...categoryNames], [categoryNames])

  const [products] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('الكل')
  const [statusFilter, setStatusFilter] = useState('All')
  const [stockFilter, setStockFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)

  const filteredProducts = useMemo(() => {
    let result = [...products]
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter((p) => p.nameAr.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q) || p.id.toString().includes(q))
    }
    if (categoryFilter !== 'الكل') result = result.filter((p) => p.category === categoryFilter)
    if (statusFilter !== 'All') result = result.filter((p) => p.status === statusFilter)
    if (stockFilter === 'low') result = result.filter((p) => p.stock > 0 && p.stock <= 10)
    else if (stockFilter === 'out') result = result.filter((p) => p.stock === 0)
    else if (stockFilter === 'in') result = result.filter((p) => p.stock > 10)
    return result
  }, [search, categoryFilter, statusFilter, stockFilter, products])

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const clearFilters = () => {
    setSearch(''); setCategoryFilter('الكل'); setStatusFilter('All'); setStockFilter('All'); setCurrentPage(1)
  }

  const hasFilters = search || categoryFilter !== 'الكل' || statusFilter !== 'All' || stockFilter !== 'All'

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">إدارة المنتجات</h1>
              <p className="text-gray-500 mt-1 text-sm">إجمالي المنتجات: <span className="font-semibold text-gray-900">{filteredProducts.length}</span></p>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="بحث باسم المنتج..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
                className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all" />
              {search && (<button onClick={() => setSearch('')} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>)}
            </div>
            <div className="relative min-w-[160px]">
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1) }} className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer">
                {categories.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative min-w-[140px]">
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1) }} className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer">
                <option value="All">الكل</option><option value="Active">نشط</option><option value="Inactive">غير نشط</option>
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative min-w-[140px]">
              <Package className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select value={stockFilter} onChange={(e) => { setStockFilter(e.target.value); setCurrentPage(1) }} className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer">
                <option value="All">كل المخزون</option><option value="in">متوفر</option><option value="low">منخفض</option><option value="out">نفذ</option>
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            {hasFilters && (<button onClick={clearFilters} className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors whitespace-nowrap">مسح الفلاتر</button>)}
          </div>
        </motion.div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المنتج</th>
                <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الفئة</th>
                <th className="px-4 py-3.5 text-right font-semibold text-gray-700">السعر</th>
                <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المخزون</th>
                <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الحالة</th>
                <th className="px-4 py-3.5 text-center font-semibold text-gray-700">مميز</th>
              </tr></thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {paginatedProducts.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3"><Package className="w-10 h-10 text-gray-300" /><p className="text-gray-500 font-medium">لا توجد منتجات مطابقة للفلاتر</p><button onClick={clearFilters} className="text-orange-600 hover:text-orange-700 font-medium text-sm">مسح الفلاتر</button></div>
                    </td></tr>
                  ) : (paginatedProducts.map((product, index) => {
                    const isLowStock = product.stock > 0 && product.stock <= 10
                    const isOutOfStock = product.stock === 0
                    return (
                      <motion.tr key={product.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, delay: index * 0.02 }}
                        className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0">
                              <CachedImage src={product.image} alt={product.nameAr} className="w-full h-full object-cover" />
                            </div>
                            <div><p className="font-medium text-gray-900">{product.nameAr}</p><p className="text-xs text-gray-500">{product.nameEn}</p></div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-gray-600">{product.category}</td>
                        <td className="px-4 py-4"><span className="font-bold text-gray-900">{product.price.toFixed(2)} ر.س</span></td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1.5">
                            <span className={cn('font-medium', isOutOfStock ? 'text-red-600' : isLowStock ? 'text-orange-600' : 'text-gray-900')}>{product.stock}</span>
                            {isLowStock && !isOutOfStock && <AlertTriangle className="w-4 h-4 text-orange-500" />}
                            {isOutOfStock && <X className="w-4 h-4 text-red-500" />}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', product.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                            {product.status === 'Active' ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}{product.status === 'Active' ? 'نشط' : 'غير نشط'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">{product.featured ? <Star className="w-5 h-5 text-yellow-500 fill-yellow-500 mx-auto" /> : <Star className="w-5 h-5 text-gray-300 mx-auto" />}</td>
                      </motion.tr>
                    )
                  }))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">عرض <span className="font-medium text-gray-900">{(currentPage - 1) * itemsPerPage + 1}</span> إلى <span className="font-medium text-gray-900">{Math.min(currentPage * itemsPerPage, filteredProducts.length)}</span> من <span className="font-medium text-gray-900">{filteredProducts.length}</span> منتج</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronRight className="w-4 h-4" /></button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button key={page} onClick={() => setCurrentPage(page)} className={cn('min-w-[36px] h-9 px-2 rounded-lg text-sm font-medium transition-colors', page === currentPage ? 'bg-orange-500 text-white' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50')}>{page}</button>
                ))}
                <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronLeft className="w-4 h-4" /></button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
