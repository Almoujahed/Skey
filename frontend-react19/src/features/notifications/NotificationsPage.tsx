import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Package, Tag, Info, Truck, CreditCard, Check, CheckCheck, ArrowLeft } from 'lucide-react'
import {
  useNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
} from '../../hooks/useNotifications'
import { formatRelativeTime } from '../../lib/utils'
import type { Notification } from '../../types'

const t = {
  title: 'الإشعارات',
  titleEn: 'Notifications',
  emptyTitle: 'لا توجد إشعارات',
  emptyTitleEn: 'No notifications yet',
  emptyDesc: 'سنخبرك فوراً عندما يكون هناك جديد',
  emptyDescEn: 'We will let you know as soon as there is something new',
  markAllRead: 'تحديد الكل كمقروء',
  markAllReadEn: 'Mark all as read',
  markRead: 'تحديد كمقروء',
  markReadEn: 'Mark as read',
  unread: 'غير مقروء',
  unreadEn: 'Unread',
}

const typeConfig: Record<
  Notification['type'],
  { icon: typeof Package; label: string; labelAr: string; color: string; bg: string }
> = {
  order: { icon: Package, label: 'Order', labelAr: 'طلب', color: 'text-blue-600', bg: 'bg-blue-100' },
  promotion: { icon: Tag, label: 'Offer', labelAr: 'عرض', color: 'text-green-600', bg: 'bg-green-100' },
  system: { icon: Info, label: 'System', labelAr: 'نظام', color: 'text-purple-600', bg: 'bg-purple-100' },
  delivery: { icon: Truck, label: 'Delivery', labelAr: 'توصيل', color: 'text-orange-600', bg: 'bg-orange-100' },
  payment: { icon: CreditCard, label: 'Payment', labelAr: 'دفع', color: 'text-red-600', bg: 'bg-red-100' },
}

export default function NotificationsPage() {
  const navigate = useNavigate()
  const { data: notifications, isLoading } = useNotifications()
  const markAsRead = useMarkNotificationAsRead()
  const markAllAsRead = useMarkAllNotificationsAsRead()

  if (isLoading && !notifications) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-3xl" dir="rtl">
        <div className="h-8 bg-gray-200 rounded-lg w-1/3 mb-6 animate-pulse" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 h-24 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  const items = notifications || []
  const unreadCount = items.filter((n) => !n.isRead).length

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t.title}
              <span className="block text-sm font-normal text-gray-500 mt-0.5">{t.titleEn}</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="text-sm text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full font-medium">
                {unreadCount} {t.unread}
              </span>
            )}
            {items.some((n) => !n.isRead) && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => markAllAsRead.mutate()}
                disabled={markAllAsRead.isPending}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
              >
                <CheckCheck className="w-4 h-4" />
                {t.markAllRead}
              </motion.button>
            )}
          </div>
        </div>

        {/* List */}
        {items.length === 0 ? (
          <div className="min-h-[50vh] flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="text-center max-w-md mx-auto"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="w-28 h-28 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg"
              >
                <Bell className="w-12 h-12 text-blue-600" strokeWidth={1.5} />
              </motion.div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                {t.emptyTitle}
                <span className="block text-sm font-normal text-gray-500 mt-1">{t.emptyTitleEn}</span>
              </h2>
              <p className="text-gray-500 text-sm">
                {t.emptyDesc}
                <span className="block text-xs text-gray-400 mt-1">{t.emptyDescEn}</span>
              </p>
            </motion.div>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {items.map((notification, index) => {
                const config = typeConfig[notification.type] || typeConfig.system
                const Icon = config.icon
                return (
                  <motion.div
                    key={notification.id}
                    layout
                    initial={{ opacity: 0, x: 30, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -30, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`flex gap-4 bg-white rounded-2xl border p-4 shadow-sm transition-colors ${
                      notification.isRead ? 'border-gray-100 opacity-75' : 'border-blue-100'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className={`w-6 h-6 ${config.color}`} />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-gray-900 text-sm">
                            {notification.title}
                          </h3>
                          <span
                            className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 ${config.bg} ${config.color}`}
                          >
                            {config.labelAr}
                          </span>
                        </div>
                        <span className="text-[11px] text-gray-400 flex-shrink-0">
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {notification.message}
                      </p>
                    </div>

                    {!notification.isRead && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => markAsRead.mutate(notification.id)}
                        disabled={markAsRead.isPending}
                        className="self-center p-2 text-green-600 hover:bg-green-50 rounded-xl transition-colors disabled:opacity-50"
                        title={t.markRead}
                      >
                        <Check className="w-5 h-5" />
                      </motion.button>
                    )}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}

        <div className="flex justify-start">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة إلى الرئيسية
          </button>
        </div>
      </motion.div>
    </div>
  )
}
