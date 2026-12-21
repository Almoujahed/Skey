import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Package,
  ChevronLeft,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  RotateCcw,
  MapPin,
  CalendarDays,
  Search,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { formatPrice } from '../../lib/utils'
import { useOrders } from '../../hooks/useOrders'
import type { OrderStatus } from '../../types'

const statusConfig: Record<OrderStatus, { icon: typeof Package; color: string; bg: string; labelAr: string; labelEn: string }> = {
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', labelAr: 'قيد الانتظار', labelEn: 'Pending' },
  confirmed: { icon: CheckCircle, color: 'text-orange-600', bg: 'bg-orange-50', labelAr: 'تم التأكيد', labelEn: 'Confirmed' },
  processing: { icon: Package, color: 'text-orange-600', bg: 'bg-orange-50', labelAr: 'قيد التحضير', labelEn: 'Processing' },
  shipped: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-50', labelAr: 'في الطريق', labelEn: 'Out for Delivery' },
  delivered: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', labelAr: 'تم التوصيل', labelEn: 'Delivered' },
  cancelled: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', labelAr: 'ملغي', labelEn: 'Cancelled' },
  returned: { icon: RotateCcw, color: 'text-gray-600', bg: 'bg-gray-50', labelAr: 'مسترجع', labelEn: 'Returned' },
}

const filters: { value: OrderStatus | 'all'; labelAr: string; labelEn: string }[] = [
  { value: 'all', labelAr: 'الكل', labelEn: 'All' },
  { value: 'pending', labelAr: 'قيد الانتظار', labelEn: 'Pending' },
  { value: 'processing', labelAr: 'قيد التحضير', labelEn: 'Processing' },
  { value: 'shipped', labelAr: 'في الطريق', labelEn: 'Out for Delivery' },
  { value: 'delivered', labelAr: 'تم التوصيل', labelEn: 'Delivered' },
  { value: 'cancelled', labelAr: 'ملغي', labelEn: 'Cancelled' },
]

const t = {
  myOrders: 'طلباتي',
  myOrdersEn: 'My Orders',
  searchOrders: 'البحث في الطلبات...',
  searchOrdersEn: 'Search orders...',
  noOrders: 'لا توجد طلبات',
  noOrdersEn: 'No orders found',
  orderNumber: 'رقم الطلب',
  orderNumberEn: 'Order #',
  items: 'منتجات',
  itemsEn: 'items',
  trackOrder: 'تتبع الطلب',
  trackOrderEn: 'Track',
  estimatedDelivery: 'وقت التوصيل المتوقع',
  estimatedDeliveryEn: 'Est. Delivery',
  reorder: 'إعادة الطلب',
  reorderEn: 'Reorder',
  loading: 'جاري التحميل...',
  error: 'فشل تحميل الطلبات',
}

function formatOrderDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) return 'اليوم / Today'
  if (diffInDays === 1) return 'أمس / Yesterday'
  if (diffInDays < 7) return `منذ ${diffInDays} أيام / ${diffInDays} days ago`
  return date.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })
}

function formatEstimated(dateStr?: string | Date): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
}

export default function OrdersPage() {
  const navigate = useNavigate()
  const { data: orders = [], isLoading, error } = useOrders()
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredOrders = orders.filter((order) => {
    const matchesFilter = filter === 'all' || order.status === filter
    const matchesSearch =
      searchQuery === '' ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some((item) =>
        (item.name || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    return matchesFilter && matchesSearch
  })

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4" dir="rtl">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-700 font-medium">{t.error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            {t.myOrders}
            <span className="block text-sm font-normal text-gray-500 mt-0.5">{t.myOrdersEn}</span>
          </h1>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            {filteredOrders.length} طلب
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchOrders}
            className="w-full pr-10 pl-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 text-right"
            dir="rtl"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {filters.map((f) => (
            <motion.button
              key={f.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === f.value
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/20'
                  : 'bg-white border border-gray-200 text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              {f.labelAr}
            </motion.button>
          ))}
        </div>

        {/* Orders List */}
        <div className="space-y-3">
          {filteredOrders.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">{t.noOrders}</p>
              <p className="text-xs text-gray-400 mt-1">{t.noOrdersEn}</p>
            </motion.div>
          )}

          {filteredOrders.map((order, index) => {
            const status = statusConfig[order.status]
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <div
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all cursor-pointer"
                  onClick={() => navigate(`/orders/${order.id}/tracking`)}
                >
                  {/* Top Row: Order Info & Status */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">{t.orderNumber} {order.orderNumber}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <CalendarDays className="w-3.5 h-3.5 text-gray-400" />
                        <span className="text-xs text-gray-500">{formatOrderDate(order.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {order.address?.subCity || order.address?.streetAddress || ''}، {order.address?.city || ''}
                        </span>
                      </div>
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${status.bg}`}>
                      <status.icon className={`w-3.5 h-3.5 ${status.color}`} />
                      <span className={`text-xs font-bold ${status.color}`}>{status.labelAr}</span>
                    </div>
                  </div>

                  {/* Items Preview */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex -space-x-2">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <div
                          key={idx}
                          className="w-10 h-10 bg-gray-50 rounded-lg border-2 border-white flex items-center justify-center overflow-hidden"
                        >
                          {item.image ? (
                            <img src={item.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-sm">🥬</span>
                          )}
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg border-2 border-white flex items-center justify-center text-xs font-bold text-gray-600">
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {itemCount} {t.items}
                    </p>
                  </div>

                  {/* Bottom Row: Total & Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-400">{t.orderNumberEn}</p>
                      <p className="font-bold text-lg text-gray-900">{formatPrice(order.total)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {order.status === 'shipped' && order.estimatedDelivery && (
                        <span className="text-xs text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full font-medium">
                          {t.estimatedDelivery}: {formatEstimated(order.estimatedDelivery)}
                        </span>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl text-sm font-bold hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/orders/${order.id}/tracking`)
                        }}
                      >
                        {order.status === 'shipped' ? t.trackOrder : t.reorder}
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
