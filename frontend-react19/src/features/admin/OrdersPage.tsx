import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  Ban,
  Box,
  Calendar,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  Filter,
  Loader2,
  Package,
  Pencil,
  Search,
  Trash2,
  Truck,
  X
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useLanguage } from '../../contexts/LanguageContext'
import { useAdminOrders, useUpdateOrderStatus, useDeleteOrder } from '../../hooks/useAdminOrders'
import type { Order, OrderStatus } from '../../types'

type UiOrderStatus = 'Pending' | 'Preparing' | 'Packed' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Returned'

const uiStatusConfig: Record<UiOrderStatus, { key: string; color: string; bg: string; icon: React.ElementType }> = {
  Pending: { key: 'admin.ordersPage.statusPending', color: 'text-yellow-700', bg: 'bg-yellow-100', icon: Clock },
  Preparing: { key: 'admin.ordersPage.statusPreparing', color: 'text-orange-700', bg: 'bg-orange-100', icon: ChefHat },
  Packed: { key: 'admin.ordersPage.statusPacked', color: 'text-blue-700', bg: 'bg-blue-100', icon: Box },
  'Out for Delivery': { key: 'admin.ordersPage.statusOutForDelivery', color: 'text-purple-700', bg: 'bg-purple-100', icon: Truck },
  Delivered: { key: 'admin.ordersPage.statusDelivered', color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle2 },
  Cancelled: { key: 'admin.ordersPage.statusCancelled', color: 'text-red-700', bg: 'bg-red-100', icon: Ban },
  Returned: { key: 'admin.ordersPage.statusReturned', color: 'text-gray-700', bg: 'bg-gray-100', icon: Package },
}

const backendToUiStatus: Record<OrderStatus, UiOrderStatus> = {
  pending: 'Pending',
  confirmed: 'Preparing',
  processing: 'Preparing',
  shipped: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
}

const uiStatusToBackend: Record<UiOrderStatus, OrderStatus> = {
  Pending: 'pending',
  Preparing: 'confirmed',
  Packed: 'processing',
  'Out for Delivery': 'shipped',
  Delivered: 'delivered',
  Cancelled: 'cancelled',
  Returned: 'returned',
}

const statusOptions: { value: UiOrderStatus | 'All'; label: string; backend?: OrderStatus }[] = [
  { value: 'All', label: 'الكل' },
  { value: 'Pending', label: 'قيد الانتظار', backend: 'pending' },
  { value: 'Preparing', label: 'قيد التحضير', backend: 'confirmed' },
  { value: 'Packed', label: 'تم التعبئة', backend: 'processing' },
  { value: 'Out for Delivery', label: 'في الطريق', backend: 'shipped' },
  { value: 'Delivered', label: 'تم التوصيل', backend: 'delivered' },
  { value: 'Cancelled', label: 'ملغي', backend: 'cancelled' },
]

export default function OrdersPage() {
  const { lang, t } = useLanguage()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<UiOrderStatus | 'All'>('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(8)
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null)

  const backendStatus = statusFilter === 'All' ? undefined : uiStatusToBackend[statusFilter]
  const { data, isLoading, error } = useAdminOrders({
    status: backendStatus,
    search: search.trim() || undefined,
    page: currentPage,
    limit: itemsPerPage,
  })
  const updateStatus = useUpdateOrderStatus()
  const deleteOrder = useDeleteOrder()

  const orders = data?.data || []
  const meta = data?.meta || { page: 1, limit: itemsPerPage, total: 0, totalPages: 0 }

  const filteredOrders = useMemo(() => {
    let result = [...orders]
    if (dateFrom) {
      const from = new Date(dateFrom)
      result = result.filter((o) => new Date(o.createdAt) >= from)
    }
    if (dateTo) {
      const to = new Date(dateTo)
      to.setHours(23, 59, 59)
      result = result.filter((o) => new Date(o.createdAt) <= to)
    }
    return result
  }, [orders, dateFrom, dateTo])

  const totalPages = meta.totalPages

  const formatOrderDate = (date: string) =>
    new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date))

  const handleExport = () => {
    const csv = [
      ['Order ID', 'Customer', 'Products', 'Total', 'Status', 'Payment Method', 'Date', 'Address'].join(','),
      ...filteredOrders.map((o) =>
        [
          o.orderNumber,
          `${o.user?.firstName || ''} ${o.user?.lastName || ''}`.trim(),
          o.items.map((i) => `${i.name}x${i.quantity}`).join('; '),
          o.total,
          backendToUiStatus[o.status],
          o.paymentMethod,
          formatOrderDate(o.createdAt),
          [o.address?.streetAddress, o.address?.subCity, o.address?.city].filter(Boolean).join(', '),
        ].join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'orders.csv'
    link.click()
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setDateFrom('')
    setDateTo('')
    setCurrentPage(1)
  }

  const handleStatusChange = (orderId: string, value: UiOrderStatus) => {
    const backendStatus = uiStatusToBackend[value]
    updateStatus.mutate({ id: orderId, status: backendStatus })
  }

  const hasFilters = search || statusFilter !== 'All' || dateFrom || dateTo

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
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
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{t('admin.ordersPage.title')}</h1>
              <p className="text-gray-500 mt-1 text-sm">
                {t('admin.ordersPage.totalOrders')}: <span className="font-semibold text-gray-900">{meta.total}</span>
              </p>
            </div>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              {t('admin.ordersPage.exportCsv')}
            </button>
          </div>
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
                placeholder={t('admin.ordersPage.searchPlaceholder')}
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

            <div className="relative min-w-[180px]">
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as UiOrderStatus | 'All')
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

            <div className="flex gap-2">
              <div className="relative min-w-[150px]">
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full pr-10 pl-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div className="relative min-w-[150px]">
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full pr-10 pl-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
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
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.orderId')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.customer')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.products')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.total')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.status')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.paymentMethod')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.ordersPage.date')}</th>
                  <th className="px-4 py-3.5 text-center font-semibold text-gray-700">{t('admin.ordersPage.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-orange-500 mx-auto" />
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-red-600">
                      <div className="flex flex-col items-center gap-3">
                        <AlertCircle className="w-10 h-10" />
                        <p className="font-medium">فشل تحميل الطلبات</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <AlertCircle className="w-10 h-10 text-gray-300" />
                            <p className="text-gray-500 font-medium">لا توجد طلبات مطابقة للفلاتر</p>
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
                      filteredOrders.map((order, index) => {
                        const uiStatus = backendToUiStatus[order.status]
                        const status = uiStatusConfig[uiStatus]
                        const StatusIcon = status.icon
                        const customerName = `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim() || '—'
                        const itemCount = order.items.reduce((s, i) => s + i.quantity, 0)
                        return (
                          <motion.tr
                            key={order.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2, delay: index * 0.03 }}
                            className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                          >
                            <td className="px-4 py-4">
                              <span className="font-mono font-medium text-gray-900">{order.orderNumber}</span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold border border-gray-200">
                                  {customerName.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{customerName}</p>
                                  <p className="text-xs text-gray-500">{order.address?.phone || order.user?.phone || ''}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-1.5 text-gray-600">
                                <Package className="w-4 h-4 text-gray-400" />
                                <span className="font-medium">{itemCount}</span>
                                <span className="text-gray-400">منتج</span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="font-bold text-gray-900">{Number(order.total).toFixed(2)}</span>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                                  status.bg,
                                  status.color
                                )}
                              >
                                <StatusIcon className="w-3.5 h-3.5" />
                                {t(status.key)}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-gray-600">{order.paymentMethod}</td>
                            <td className="px-4 py-4 text-gray-600 whitespace-nowrap">{formatOrderDate(order.createdAt)}</td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => setViewingOrder(order)}
                                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title={t('admin.ordersPage.view')}
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setViewingOrder(order)}
                                  className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                  title={t('admin.ordersPage.edit')}
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <div className="relative">
                                  <select
                                    value={uiStatus}
                                    onChange={(e) => handleStatusChange(order.id, e.target.value as UiOrderStatus)}
                                    disabled={updateStatus.isPending}
                                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    {statusOptions
                                      .filter((o) => o.value !== 'All')
                                      .map((o) => (
                                        <option key={o.value} value={o.value}>
                                          {o.label}
                                        </option>
                                      ))}
                                  </select>
                                  <button
                                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                    title="تغيير الحالة"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <button
                                  onClick={() => setShowDeleteModal(order.id)}
                                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title={t('admin.ordersPage.delete')}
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
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">
                عرض <span className="font-medium text-gray-900">{(meta.page - 1) * meta.limit + 1}</span> إلى{' '}
                <span className="font-medium text-gray-900">
                  {Math.min(meta.page * meta.limit, meta.total)}
                </span>{' '}
                من <span className="font-medium text-gray-900">{meta.total}</span> طلب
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

      {/* View Order Modal */}
      <AnimatePresence>
        {viewingOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setViewingOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    {t('admin.ordersPage.orderId')}: {viewingOrder.orderNumber}
                  </h3>
                  <button
                    onClick={() => setViewingOrder(null)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-gray-500 mb-1">{t('admin.ordersPage.customer')}</p>
                      <p className="font-medium text-gray-900">
                        {`${viewingOrder.user?.firstName || ''} ${viewingOrder.user?.lastName || ''}`.trim() || '—'}
                      </p>
                      <p className="text-gray-500">{viewingOrder.user?.email}</p>
                      <p className="text-gray-500">{viewingOrder.address?.phone || viewingOrder.user?.phone}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-gray-500 mb-1">{t('admin.ordersPage.paymentMethod')}</p>
                      <p className="font-medium text-gray-900">{viewingOrder.paymentMethod}</p>
                      <p className="text-gray-500">
                        {viewingOrder.paymentStatus === 'paid'
                          ? 'مدفوع'
                          : viewingOrder.paymentStatus === 'pending'
                          ? 'معلق'
                          : viewingOrder.paymentStatus === 'failed'
                          ? 'فاشل'
                          : viewingOrder.paymentStatus === 'refunded'
                          ? 'مسترجع'
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-500 mb-1">عنوان التوصيل / Delivery Address</p>
                    <p className="font-medium text-gray-900">
                      {[viewingOrder.address?.streetAddress, viewingOrder.address?.subCity, viewingOrder.address?.city, viewingOrder.address?.country]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 mb-2">{t('admin.ordersPage.products')}</p>
                    <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden">
                      {viewingOrder.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50">
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover border border-gray-200" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-gray-500">
                              {item.quantity} × {Number(item.price).toFixed(2)} بير
                            </p>
                          </div>
                          <p className="font-medium text-gray-900">{Number(item.total).toFixed(2)} بير</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                    <span className="text-gray-500">{t('admin.ordersPage.total')}</span>
                    <span className="text-xl font-bold text-gray-900">{Number(viewingOrder.total).toFixed(2)} بير</span>
                  </div>

                  {viewingOrder.notes && (
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-gray-500 mb-1">ملاحظات</p>
                      <p className="text-gray-900">{viewingOrder.notes}</p>
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => setViewingOrder(null)}
                    className="w-full px-5 py-2.5 rounded-lg bg-gray-100 text-gray-700 font-medium text-sm hover:bg-gray-200 transition-colors"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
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
              <h3 className="text-lg font-bold text-gray-900 mb-2">حذف الطلب</h3>
              <p className="text-gray-500 text-sm mb-6">
                هل أنت متأكد من حذف الطلب <span className="font-mono font-medium text-gray-900">{showDeleteModal}</span>؟
                لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="px-5 py-2.5 rounded-lg border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => {
                    deleteOrder.mutate(showDeleteModal)
                    setShowDeleteModal(null)
                  }}
                  disabled={deleteOrder.isPending}
                  className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-medium text-sm hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {deleteOrder.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  حذف
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
