import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle,
  Clock,
  MapPin,
  Navigation,
  PhoneCall,
  MessageCircle,
  Star,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { formatPrice } from '../../lib/utils'
import { useOrder } from '../../hooks/useOrders'
import type { OrderStatus } from '../../types'

const trackingSteps: { status: OrderStatus; labelAr: string; labelEn: string; descriptionAr: string; descriptionEn: string }[] = [
  { status: 'pending', labelAr: 'تم الطلب', labelEn: 'Order Placed', descriptionAr: 'تم استلام طلبك بنجاح', descriptionEn: 'Your order has been received' },
  { status: 'confirmed', labelAr: 'تم التأكيد', labelEn: 'Confirmed', descriptionAr: 'تم تأكيد طلبك من المتجر', descriptionEn: 'Order confirmed by store' },
  { status: 'processing', labelAr: 'قيد التحضير', labelEn: 'Processing', descriptionAr: 'يتم تحضير المنتجات الآن', descriptionEn: 'Items are being prepared' },
  { status: 'shipped', labelAr: 'في الطريق', labelEn: 'Out for Delivery', descriptionAr: 'السائق في طريقه إليك', descriptionEn: 'Driver is on the way' },
  { status: 'delivered', labelAr: 'تم التوصيل', labelEn: 'Delivered', descriptionAr: 'تم توصيل طلبك بنجاح', descriptionEn: 'Order delivered successfully' },
]

const t = {
  orderTracking: 'تتبع الطلب',
  orderTrackingEn: 'Order Tracking',
  orderNumber: 'رقم الطلب',
  orderNumberEn: 'Order #',
  estimatedDelivery: 'وقت التوصيل المتوقع',
  estimatedDeliveryEn: 'Estimated Delivery',
  orderStatus: 'حالة الطلب',
  orderStatusEn: 'Order Status',
  driverInfo: 'معلومات السائق',
  driverInfoEn: 'Delivery Driver',
  rating: 'التقييم',
  ratingEn: 'Rating',
  trips: 'رحلة',
  tripsEn: 'trips',
  callDriver: 'اتصال',
  callDriverEn: 'Call',
  messageDriver: 'رسالة',
  messageDriverEn: 'Message',
  liveMap: 'الخريطة المباشرة',
  liveMapEn: 'Live Map',
  orderDetails: 'تفاصيل الطلب',
  orderDetailsEn: 'Order Details',
  subtotal: 'المجموع الفرعي',
  subtotalEn: 'Subtotal',
  deliveryFee: 'رسوم التوصيل',
  deliveryFeeEn: 'Delivery Fee',
  total: 'الإجمالي',
  totalEn: 'Total',
  free: 'مجاني',
  freeEn: 'Free',
  deliveryAddress: 'عنوان التوصيل',
  deliveryAddressEn: 'Delivery Address',
  backToOrders: 'العودة للطلبات',
  backToOrdersEn: 'Back to Orders',
  loading: 'جاري التحميل...',
  error: 'فشل تحميل تفاصيل الطلب',
  notFound: 'الطلب غير موجود',
}

function formatDateTime(dateStr?: string | Date): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('ar-SA', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: order, isLoading, error } = useOrder(id || '')

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4" dir="rtl">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-700 font-medium">{error ? t.error : t.notFound}</p>
          <button
            onClick={() => navigate('/orders')}
            className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-xl font-medium"
          >
            {t.backToOrders}
          </button>
        </div>
      </div>
    )
  }

  const currentStepIndex = trackingSteps.findIndex((s) => s.status === order.status)
  const progressPercent = Math.max(0, ((currentStepIndex + 1) / trackingSteps.length) * 100)

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate('/orders')}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600 transition-colors mb-2"
            >
              <ArrowRight className="w-4 h-4" />
              {t.backToOrders}
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {t.orderTracking}
              <span className="block text-sm font-normal text-gray-500 mt-0.5">{t.orderTrackingEn}</span>
            </h1>
          </div>
          <div className="text-left">
            <span className="text-xs text-gray-400">{t.orderNumberEn}</span>
            <p className="font-bold text-gray-900">{order.orderNumber}</p>
          </div>
        </div>

        {/* Estimated Delivery Card */}
        {order.estimatedDelivery && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-5 text-white shadow-lg shadow-orange-500/25"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">{t.estimatedDelivery}</p>
                <p className="text-3xl font-bold mt-1">{formatDateTime(order.estimatedDelivery)}</p>
                <p className="text-orange-200 text-xs mt-0.5">{t.estimatedDeliveryEn}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                <Clock className="w-8 h-8 text-white" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Animated Progress Bar */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4">
            {t.orderStatus}
            <span className="block text-xs font-normal text-gray-400">{t.orderStatusEn}</span>
          </h2>
          <div className="relative">
            {/* Progress Bar Background */}
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
                className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full"
              />
            </div>
            {/* Steps */}
            <div className="flex justify-between mt-3">
              {trackingSteps.map((step, index) => {
                const isCompleted = index <= currentStepIndex
                const isCurrent = index === currentStepIndex
                return (
                  <div key={step.status} className="flex flex-col items-center flex-1">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: index * 0.1 + 0.5 }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${
                        isCompleted
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-400'
                      } ${isCurrent ? 'ring-4 ring-orange-200' : ''}`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </motion.div>
                    <span className={`text-[10px] font-medium text-center ${isCurrent ? 'text-orange-600 font-bold' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                      {step.labelAr}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Driver Info */}
        {order.status === 'shipped' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
          >
            <h2 className="font-bold text-gray-900 mb-4">
              {t.driverInfo}
              <span className="block text-xs font-normal text-gray-400">{t.driverInfoEn}</span>
            </h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-yellow-400 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                S
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-gray-900">سائق التوصيل</h3>
                  <span className="text-xs text-gray-400">/ Delivery Driver</span>
                </div>
                <p className="text-sm text-gray-500">موتوسيكل - أبيض / Motorcycle - White</p>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-bold text-gray-700">4.8</span>
                  </div>
                  <span className="text-xs text-gray-400">1200 {t.trips}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <motion.a
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href="tel:+251911234567"
                  className="w-10 h-10 bg-green-500 text-white rounded-xl flex items-center justify-center hover:bg-green-600 transition-colors shadow-sm"
                  title={t.callDriver}
                >
                  <PhoneCall className="w-4 h-4" />
                </motion.a>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-blue-500 text-white rounded-xl flex items-center justify-center hover:bg-blue-600 transition-colors shadow-sm"
                  title={t.messageDriver}
                >
                  <MessageCircle className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Live Map Placeholder */}
        {order.status === 'shipped' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
          >
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">
                {t.liveMap}
                <span className="block text-xs font-normal text-gray-400">{t.liveMapEn}</span>
              </h2>
            </div>
            <div className="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <div className="absolute inset-0 opacity-30">
                <div className="w-full h-full" style={{
                  backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)',
                  backgroundSize: '40px 40px'
                }} />
              </div>
              <div className="text-center relative z-10">
                <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Navigation className="w-8 h-8 text-orange-500" />
                </div>
                <p className="text-sm font-medium text-gray-700">السائق في الطريق</p>
                <p className="text-xs text-gray-400">Driver is on the way</p>
                <p className="text-xs text-orange-600 mt-1 font-medium">5.2 km - 12 min</p>
              </div>
              <motion.div
                className="absolute top-1/3 left-1/2 w-4 h-4 bg-orange-500 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div className="absolute top-1/3 left-1/2 w-4 h-4 bg-orange-500 rounded-full -translate-x-1/2 -translate-y-1/2" />
            </div>
          </motion.div>
        )}

        {/* Order Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
        >
          <h2 className="font-bold text-gray-900 mb-4">
            {t.orderDetails}
            <span className="block text-xs font-normal text-gray-400">{t.orderDetailsEn}</span>
          </h2>
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden border border-gray-100">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">🥬</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">x{item.quantity}</p>
                </div>
                <span className="font-bold text-gray-900">{formatPrice(item.total)}</span>
              </div>
            ))}
          </div>

          {/* Price Summary */}
          <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">{t.subtotal}</span>
              <span className="font-medium text-gray-900">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{t.deliveryFee}</span>
              <span className="text-green-600 font-bold">{t.free}</span>
            </div>
            <div className="border-t border-gray-100 pt-2 flex justify-between">
              <span className="font-bold text-gray-900 text-base">{t.total}</span>
              <span className="font-bold text-orange-600 text-lg">{formatPrice(order.total)}</span>
            </div>
          </div>
        </motion.div>

        {/* Delivery Address */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
        >
          <h2 className="font-bold text-gray-900 mb-3">
            {t.deliveryAddress}
            <span className="block text-xs font-normal text-gray-400">{t.deliveryAddressEn}</span>
          </h2>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">{order.address?.buildingName || order.address?.streetAddress || ''}</p>
              <p className="text-sm text-gray-500">
                {order.address?.subCity || order.address?.neighborhood || ''}، {order.address?.city || ''}
                {order.address?.apartmentNumber && `، شقة ${order.address.apartmentNumber}`}
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
