import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  X,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Download,
  Package,
  AlertTriangle,
  XCircle,
  ArrowUpDown,
  Warehouse,
  AlertCircle,
  Check,
} from 'lucide-react'
import { cn, formatDate } from '../../lib/utils'

type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

interface InventoryItem {
  id: number
  name: string
  sku: string
  category: string
  image: string
  stock: number
  reorderLevel: number
  status: StockStatus
  warehouse: string
  lastUpdated: string
  unitPrice: number
}

const statusConfig: Record<StockStatus, { label: string; color: string; bg: string }> = {
  'In Stock': { label: 'متوفر', color: 'text-green-700', bg: 'bg-green-100' },
  'Low Stock': { label: 'منخفض', color: 'text-orange-700', bg: 'bg-orange-100' },
  'Out of Stock': { label: 'نفذ', color: 'text-red-700', bg: 'bg-red-100' },
}

const warehouses = ['الرياض الرئيسي', 'جدة الشمالي', 'الدمام الصناعي', 'مكة الجنوبي']

const mockInventory: InventoryItem[] = [
  { id: 1, name: 'تفاح أحمر فاخر', sku: 'FRU-001', category: 'الفواكه', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=1024&h=1024&fit=crop', stock: 120, reorderLevel: 20, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T10:00:00', unitPrice: 8.5 },
  { id: 2, name: 'موز كافنديش', sku: 'FRU-002', category: 'الفواكه', image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=1024&h=1024&fit=crop', stock: 85, reorderLevel: 15, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T09:30:00', unitPrice: 6.75 },
  { id: 3, name: 'برتقال نافل', sku: 'FRU-003', category: 'الفواكه', image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=1024&h=1024&fit=crop', stock: 60, reorderLevel: 25, status: 'In Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-27T16:00:00', unitPrice: 7.0 },
  { id: 4, name: 'فراولة طازجة', sku: 'FRU-004', category: 'الفواكه', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=1024&h=1024&fit=crop', stock: 45, reorderLevel: 20, status: 'In Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-27T14:00:00', unitPrice: 15.0 },
  { id: 5, name: 'عنب أحمر بدون بذور', sku: 'FRU-005', category: 'الفواكه', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?w=1024&h=1024&fit=crop', stock: 12, reorderLevel: 15, status: 'Low Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T08:00:00', unitPrice: 12.5 },
  { id: 6, name: 'طماطم كرزية', sku: 'VEG-001', category: 'الخضروات', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=1024&h=1024&fit=crop', stock: 200, reorderLevel: 30, status: 'In Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-28T11:00:00', unitPrice: 5.5 },
  { id: 7, name: 'خيار طازج', sku: 'VEG-002', category: 'الخضروات', image: 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=1024&h=1024&fit=crop', stock: 150, reorderLevel: 25, status: 'In Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-27T10:00:00', unitPrice: 4.0 },
  { id: 8, name: 'جزر عضوي', sku: 'VEG-003', category: 'الخضروات', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=1024&h=1024&fit=crop', stock: 180, reorderLevel: 20, status: 'In Stock', warehouse: 'مكة الجنوبي', lastUpdated: '2026-06-26T15:00:00', unitPrice: 3.75 },
  { id: 9, name: 'بصل أحمر', sku: 'VEG-004', category: 'الخضروات', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=1024&h=1024&fit=crop', stock: 250, reorderLevel: 30, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T07:00:00', unitPrice: 3.5 },
  { id: 10, name: 'فلفل أخضر حلو', sku: 'VEG-005', category: 'الخضروات', image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=1024&h=1024&fit=crop', stock: 8, reorderLevel: 15, status: 'Low Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-28T12:00:00', unitPrice: 5.0 },
  { id: 11, name: 'حليب كامل الدسم', sku: 'DAI-001', category: 'الألبان', image: 'https://images.unsplash.com/photo-1601436423474-51738541c1b1?w=1024&h=1024&fit=crop', stock: 100, reorderLevel: 20, status: 'In Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-27T09:00:00', unitPrice: 6.5 },
  { id: 12, name: 'جبنة كريمي', sku: 'DAI-002', category: 'الألبان', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=1024&h=1024&fit=crop', stock: 55, reorderLevel: 10, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T10:30:00', unitPrice: 14.0 },
  { id: 13, name: 'زبادي يوناني', sku: 'DAI-003', category: 'الألبان', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=1024&h=1024&fit=crop', stock: 70, reorderLevel: 15, status: 'In Stock', warehouse: 'مكة الجنوبي', lastUpdated: '2026-06-26T11:00:00', unitPrice: 5.5 },
  { id: 14, name: 'زبدة غير مملحة', sku: 'DAI-004', category: 'الألبان', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=1024&h=1024&fit=crop', stock: 0, reorderLevel: 10, status: 'Out of Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-25T16:00:00', unitPrice: 12.0 },
  { id: 15, name: 'لبن رايب', sku: 'DAI-005', category: 'الألبان', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=1024&h=1024&fit=crop', stock: 65, reorderLevel: 15, status: 'In Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-28T08:30:00', unitPrice: 4.5 },
  { id: 16, name: 'خبز عربي طازج', sku: 'BAK-001', category: 'المخبوزات', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1024&h=1024&fit=crop', stock: 300, reorderLevel: 50, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T06:00:00', unitPrice: 2.5 },
  { id: 17, name: 'كرواسان زبدة', sku: 'BAK-002', category: 'المخبوزات', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1024&h=1024&fit=crop', stock: 80, reorderLevel: 15, status: 'In Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-27T13:00:00', unitPrice: 5.0 },
  { id: 18, name: 'كعك الشوكولاتة', sku: 'BAK-003', category: 'المخبوزات', image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=1024&h=1024&fit=crop', stock: 50, reorderLevel: 10, status: 'In Stock', warehouse: 'مكة الجنوبي', lastUpdated: '2026-06-26T10:00:00', unitPrice: 8.0 },
  { id: 19, name: 'خبز توست أبيض', sku: 'BAK-004', category: 'المخبوزات', image: 'https://images.unsplash.com/photo-1621523132966-19f711d565d1?w=1024&h=1024&fit=crop', stock: 120, reorderLevel: 20, status: 'In Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-28T09:00:00', unitPrice: 4.0 },
  { id: 20, name: 'دونات مشكلة', sku: 'BAK-005', category: 'المخبوزات', image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=1024&h=1024&fit=crop', stock: 5, reorderLevel: 10, status: 'Low Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T11:30:00', unitPrice: 9.0 },
  { id: 21, name: 'لحم بقري طازج', sku: 'MEA-001', category: 'اللحوم والدواجن', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1024&h=1024&fit=crop', stock: 25, reorderLevel: 10, status: 'In Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-27T08:00:00', unitPrice: 65.0 },
  { id: 22, name: 'دجاج كامل', sku: 'MEA-002', category: 'اللحوم والدواجن', image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=1024&h=1024&fit=crop', stock: 40, reorderLevel: 15, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T07:30:00', unitPrice: 28.0 },
  { id: 23, name: 'لحم ضأن', sku: 'MEA-003', category: 'اللحوم والدواجن', image: 'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?w=1024&h=1024&fit=crop', stock: 0, reorderLevel: 8, status: 'Out of Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-24T14:00:00', unitPrice: 95.0 },
  { id: 24, name: 'كباب مشوي', sku: 'MEA-004', category: 'اللحوم والدواجن', image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=1024&h=1024&fit=crop', stock: 30, reorderLevel: 10, status: 'In Stock', warehouse: 'مكة الجنوبي', lastUpdated: '2026-06-26T12:00:00', unitPrice: 45.0 },
  { id: 25, name: 'سمك فيليه', sku: 'SEA-001', category: 'المأكولات البحرية', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1024&h=1024&fit=crop', stock: 20, reorderLevel: 8, status: 'In Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-27T10:00:00', unitPrice: 42.0 },
  { id: 26, name: 'جمبري كبير', sku: 'SEA-002', category: 'المأكولات البحرية', image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=1024&h=1024&fit=crop', stock: 18, reorderLevel: 8, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-28T09:00:00', unitPrice: 55.0 },
  { id: 27, name: 'سلمون نرويجي', sku: 'SEA-003', category: 'المأكولات البحرية', image: 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=1024&h=1024&fit=crop', stock: 6, reorderLevel: 8, status: 'Low Stock', warehouse: 'الدمام الصناعي', lastUpdated: '2026-06-28T10:00:00', unitPrice: 78.0 },
  { id: 28, name: 'ماء معدني', sku: 'BEV-001', category: 'المشروبات', image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=1024&h=1024&fit=crop', stock: 500, reorderLevel: 50, status: 'In Stock', warehouse: 'مكة الجنوبي', lastUpdated: '2026-06-28T06:00:00', unitPrice: 1.5 },
  { id: 29, name: 'عصير برتقال طبيعي', sku: 'BEV-002', category: 'المشروبات', image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=1024&h=1024&fit=crop', stock: 90, reorderLevel: 20, status: 'In Stock', warehouse: 'الرياض الرئيسي', lastUpdated: '2026-06-27T14:00:00', unitPrice: 7.5 },
  { id: 30, name: 'قهوة عربية', sku: 'BEV-003', category: 'المشروبات', image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1024&h=1024&fit=crop', stock: 0, reorderLevel: 10, status: 'Out of Stock', warehouse: 'جدة الشمالي', lastUpdated: '2026-06-23T16:00:00', unitPrice: 55.0 },
]

const categories = ['الكل', 'الفواكه', 'الخضروات', 'الألبان', 'المخبوزات', 'اللحوم والدواجن', 'المأكولات البحرية', 'المشروبات']

const statusOptions = [
  { value: 'All', label: 'كل الحالات' },
  { value: 'In Stock', label: 'متوفر' },
  { value: 'Low Stock', label: 'منخفض' },
  { value: 'Out of Stock', label: 'نفذ' },
]

export default function InventoryPage() {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('الكل')
  const [statusFilter, setStatusFilter] = useState('All')
  const [warehouseFilter, setWarehouseFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [showDeleteModal, setShowDeleteModal] = useState<number | null>(null)
  const [showDetailModal, setShowDetailModal] = useState<InventoryItem | null>(null)

  const filteredInventory = useMemo(() => {
    let result = [...mockInventory]

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.sku.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      )
    }

    if (categoryFilter !== 'الكل') {
      result = result.filter((i) => i.category === categoryFilter)
    }

    if (statusFilter !== 'All') {
      result = result.filter((i) => i.status === statusFilter)
    }

    if (warehouseFilter !== 'All') {
      result = result.filter((i) => i.warehouse === warehouseFilter)
    }

    return result
  }, [search, categoryFilter, statusFilter, warehouseFilter])

  const totalPages = Math.ceil(filteredInventory.length / itemsPerPage)
  const paginatedItems = filteredInventory.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const totalProducts = mockInventory.length
  const lowStockCount = mockInventory.filter((i) => i.status === 'Low Stock').length
  const outOfStockCount = mockInventory.filter((i) => i.status === 'Out of Stock').length
  const totalValue = mockInventory.reduce((sum, i) => sum + i.stock * i.unitPrice, 0)

  const handleExport = () => {
    const csv = [
      ['Product', 'SKU', 'Category', 'Stock', 'Reorder Level', 'Status', 'Warehouse', 'Last Updated'].join(','),
      ...filteredInventory.map((i) =>
        [i.name, i.sku, i.category, i.stock, i.reorderLevel, i.status, i.warehouse, formatDate(i.lastUpdated)].join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'inventory.csv'
    link.click()
  }

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('الكل')
    setStatusFilter('All')
    setWarehouseFilter('All')
    setCurrentPage(1)
  }

  const hasFilters = search || categoryFilter !== 'الكل' || statusFilter !== 'All' || warehouseFilter !== 'All'

  const stats = [
    { title: 'إجمالي المنتجات', value: totalProducts.toString(), icon: Package, color: 'bg-blue-50 text-blue-600' },
    { title: 'مخزون منخفض', value: lowStockCount.toString(), icon: AlertTriangle, color: 'bg-orange-50 text-orange-600' },
    { title: 'نفذ المخزون', value: outOfStockCount.toString(), icon: XCircle, color: 'bg-red-50 text-red-600' },
    { title: 'القيمة الإجمالية', value: `${totalValue.toFixed(0)} ر.س`, icon: ArrowUpDown, color: 'bg-green-50 text-green-600' },
  ]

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
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">إدارة المخزون</h1>
              <p className="text-gray-500 mt-1 text-sm">
                إجمالي المنتجات: <span className="font-semibold text-gray-900">{filteredInventory.length}</span>
              </p>
            </div>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              تصدير CSV
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">{stat.title}</p>
                    <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', stat.color.split(' ')[0])}>
                    <Icon className={cn('w-5 h-5', stat.color.split(' ')[1])} />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm"
        >
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="بحث باسم المنتج أو SKU..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative min-w-[160px]">
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative min-w-[150px]">
              <AlertTriangle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative min-w-[170px]">
              <Warehouse className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={warehouseFilter}
                onChange={(e) => {
                  setWarehouseFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer"
              >
                <option value="All">كل المستودعات</option>
                {warehouses.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors whitespace-nowrap"
              >
                مسح الفلاتر
              </button>
            )}
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المنتج</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">SKU</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الفئة</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المخزون</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">مستوى إعادة الطلب</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الحالة</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المستودع</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">آخر تحديث</th>
                  <th className="px-4 py-3.5 text-center font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle className="w-10 h-10 text-gray-300" />
                          <p className="text-gray-500 font-medium">لا توجد منتجات مطابقة للفلاتر</p>
                          <button
                            onClick={clearFilters}
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                          >
                            مسح الفلاتر
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item, index) => {
                      const status = statusConfig[item.status]
                      const isLowStock = item.stock > 0 && item.stock <= item.reorderLevel
                      return (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2, delay: index * 0.02 }}
                          className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none'
                                    ;(e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="flex items-center justify-center w-full h-full text-gray-400"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg></div>'
                                  }}
                                />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{item.name}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-mono font-medium text-gray-600">{item.sku}</span>
                          </td>
                          <td className="px-4 py-4 text-gray-600">{item.category}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1.5">
                              <span className={cn(
                                'font-bold',
                                item.status === 'Out of Stock' ? 'text-red-600' : item.status === 'Low Stock' ? 'text-orange-600' : 'text-gray-900'
                              )}>
                                {item.stock}
                              </span>
                              {isLowStock && item.status !== 'Out of Stock' && (
                                <AlertTriangle className="w-4 h-4 text-orange-500" />
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-gray-600">{item.reorderLevel}</td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                                status.bg,
                                status.color
                              )}
                            >
                              {item.status === 'In Stock' ? <Check className="w-3.5 h-3.5" /> : item.status === 'Out of Stock' ? <X className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                              {status.label}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-gray-600">{item.warehouse}</td>
                          <td className="px-4 py-4 text-gray-600 whitespace-nowrap">{formatDate(item.lastUpdated)}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setShowDetailModal(item)}
                                className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                title="تفاصيل"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setShowDeleteModal(item.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="حذف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      )
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">
                عرض <span className="font-medium text-gray-900">{(currentPage - 1) * itemsPerPage + 1}</span> إلى{' '}
                <span className="font-medium text-gray-900">
                  {Math.min(currentPage * itemsPerPage, filteredInventory.length)}
                </span>{' '}
                من <span className="font-medium text-gray-900">{filteredInventory.length}</span> منتج
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      'min-w-[36px] h-9 px-2 rounded-lg text-sm font-medium transition-colors',
                      page === currentPage
                        ? 'bg-orange-500 text-white'
                        : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Delete & Detail Modals */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowDeleteModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full text-center"
            >
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">حذف المنتج من المخزون</h3>
              <p className="text-gray-500 text-sm mb-6">هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setShowDeleteModal(null)} className="px-5 py-2.5 rounded-lg border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors">إلغاء</button>
                <button onClick={() => setShowDeleteModal(null)} className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-medium text-sm hover:bg-red-700 transition-colors">حذف</button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showDetailModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowDetailModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-20 h-20 rounded-lg overflow-hidden border bg-gray-100">
                  <img src={showDetailModal.image} alt={showDetailModal.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">{showDetailModal.name}</h3>
                  <p className="text-sm text-gray-500">SKU: {showDetailModal.sku}</p>
                  <p className="text-sm text-gray-500">الفئة: {showDetailModal.category}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <p className="text-xs text-gray-500">المخزون</p>
                  <p className="font-medium text-gray-900">{showDetailModal.stock}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">المستودع</p>
                  <p className="font-medium text-gray-900">{showDetailModal.warehouse}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">سعر الوحدة</p>
                  <p className="font-medium text-gray-900">{showDetailModal.unitPrice} ر.س</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">آخر تحديث</p>
                  <p className="font-medium text-gray-900">{formatDate(showDetailModal.lastUpdated)}</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowDetailModal(null)} className="px-4 py-2 rounded-lg border">إغلاق</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
