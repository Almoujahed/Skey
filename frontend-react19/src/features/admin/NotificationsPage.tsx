import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Bell,
  Check,
  Trash2,
  ShoppingCart,
  Package,
  Truck,
  AlertTriangle,
  Info,
  CheckCircle,
} from 'lucide-react';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'order' | 'delivery' | 'inventory' | 'system' | 'alert';
  read: boolean;
  time: string;
}

const notifications: Notification[] = [
  { id: 1, title: 'طلب جديد', message: 'طلب جديد #ORD-8543 بقيمة 450 بير من أحمد محمد', type: 'order', read: false, time: '2 دقيقة' },
  { id: 2, title: 'تم التوصيل', message: 'تم توصيل الطلب #ORD-8521 بنجاح', type: 'delivery', read: false, time: '5 دقائق' },
  { id: 3, title: 'مخزون منخفض', message: 'المنتج "زيت دوار الشمس" وصل للحد الأدنى (5 قطع)', type: 'inventory', read: false, time: '15 دقيقة' },
  { id: 4, title: 'عميل جديد', message: 'انضم عميل جديد: تigist Bekele', type: 'system', read: true, time: '30 دقيقة' },
  { id: 5, title: 'طلب ملغي', message: 'تم إلغاء الطلب #ORD-8539 من قبل العميل', type: 'alert', read: false, time: '45 دقيقة' },
  { id: 6, title: 'تم الشحن', message: 'الطلب #ORD-8540 في الطريق للتوصيل', type: 'delivery', read: true, time: '1 ساعة' },
  { id: 7, title: 'تقييم جديد', message: 'قيم العميل دawit الطلب بـ 5 نجوم', type: 'system', read: true, time: '2 ساعة' },
  { id: 8, title: 'مخزون منخفض', message: 'المنتج "ملح طعام" وصل للحد الأدنى (8 قطع)', type: 'inventory', read: false, time: '3 ساعات' },
  { id: 9, title: 'طلب جديد', message: 'طلب جديد #ORD-8542 بقيمة 1280 بير من فاطمة علي', type: 'order', read: true, time: '4 ساعات' },
  { id: 10, title: 'تحديث النظام', message: 'تم تحديث النظام إلى الإصدار 2.1.0', type: 'system', read: true, time: '5 ساعات' },
];

const typeConfig: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  order: { icon: <ShoppingCart className="w-4 h-4" />, color: 'text-blue-600', bg: 'bg-blue-50' },
  delivery: { icon: <Truck className="w-4 h-4" />, color: 'text-green-600', bg: 'bg-green-50' },
  inventory: { icon: <Package className="w-4 h-4" />, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  system: { icon: <Info className="w-4 h-4" />, color: 'text-purple-600', bg: 'bg-purple-50' },
  alert: { icon: <AlertTriangle className="w-4 h-4" />, color: 'text-red-600', bg: 'bg-red-50' },
};

export default function NotificationsPage() {
  const [items, setItems] = useState(notifications);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  const filtered = items.filter(n => {
    const matchesRead = filter === 'all' || (filter === 'unread' ? !n.read : n.read);
    const matchesType = selectedType === 'all' || n.type === selectedType;
    return matchesRead && matchesType;
  });

  const unreadCount = items.filter(n => !n.read).length;

  const markAsRead = (id: number) => {
    setItems(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setItems(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: number) => {
    setItems(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setItems([]);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الإشعارات</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة الإشعارات والتنبيهات</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"
          >
            <Check className="w-4 h-4" />
            تحديد الكل كمقروء
          </button>
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            مسح الكل
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">الكل</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{items.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-blue-500" />
            <span className="text-sm text-gray-500">غير مقروء</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{unreadCount}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingCart className="w-4 h-4 text-green-500" />
            <span className="text-sm text-gray-500">طلبات</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{items.filter(n => n.type === 'order').length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            <span className="text-sm text-gray-500">تنبيهات</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{items.filter(n => n.type === 'inventory' || n.type === 'alert').length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['all', 'unread', 'read'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-yellow-400 text-black'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f === 'all' ? 'الكل' : f === 'unread' ? 'غير مقروء' : 'مقروء'}
          </button>
        ))}
        <div className="w-px h-8 bg-gray-200 mx-2" />
        {(['all', 'order', 'delivery', 'inventory', 'system', 'alert'] as const).map(t => (
          <button
            key={t}
            onClick={() => setSelectedType(t)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedType === t
                ? 'bg-gray-800 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t === 'all' ? 'الكل' : t === 'order' ? 'طلبات' : t === 'delivery' ? 'توصيل' : t === 'inventory' ? 'مخزون' : t === 'system' ? 'نظام' : 'تنبيهات'}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد إشعارات</p>
            </div>
          ) : (
            filtered.map(notification => {
              const config = typeConfig[notification.type];
              return (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50/30' : ''
                  }`}
                >
                  <div className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center ${config.color} flex-shrink-0`}>
                    {config.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900">{notification.title}</p>
                      {!notification.read && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{notification.message}</p>
                    <p className="text-xs text-gray-400">{notification.time}</p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!notification.read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="تحديد كمقروء"
                      >
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
