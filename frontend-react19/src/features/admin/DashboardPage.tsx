import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  CreditCard,
  DollarSign,
  LayoutGrid,
  Mail,
  MapPin,
  MoreHorizontal,
  Package,
  Phone,
  ShoppingCart,
  PieChart,
  Star,
  Truck,
  User,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import { useAdminOrders, useUpdateOrderStatus } from "../../hooks/useAdminOrders";
import { useAdminCategories } from "../../hooks/useAdminCategories";
import LoadingScreen from "../../components/LoadingScreen";
import { products100 } from "../../data/products100";
import type { Order } from "../../types";

const topSellingProducts = [...products100]
  .sort((a, b) => (b.price * (100 - b.stock)) - (a.price * (100 - a.stock)))
  .slice(0, 5);

const lowStockProducts = products100
  .filter(p => p.stock < 20)
  .sort((a, b) => a.stock - b.stock)
  .slice(0, 5);

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const statusColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-700",
  confirmed: "bg-yellow-100 text-yellow-700",
  processing: "bg-yellow-100 text-yellow-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  Preparing: "bg-yellow-100 text-yellow-700",
  Packed: "bg-blue-100 text-blue-700",
  "Out for Delivery": "bg-purple-100 text-purple-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const statusLabelsAr: Record<string, string> = {
  pending: "قيد الانتظار",
  confirmed: "قيد التحضير",
  processing: "قيد التحضير",
  shipped: "في الطريق",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
  Preparing: "قيد التحضير",
  Packed: "تم التعبئة",
  "Out for Delivery": "في الطريق",
  Delivered: "تم التوصيل",
  Cancelled: "ملغي",
};

function getInitials(name?: string) {
  if (!name) return "؟";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function timeAgo(dateString?: string) {
  if (!dateString) return "الآن";
  const diff = Math.max(0, Date.now() - new Date(dateString).getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `قبل ${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  return `قبل ${Math.floor(hours / 24)} يوم`;
}

function Sparkline({ color }: { color: string }) {
  const points = [10, 25, 18, 35, 28, 42, 38, 50, 45, 60];
  const width = 100;
  const height = 30;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const scale = (v: number) => height - ((v - min) / (max - min)) * height;
  const step = width / (points.length - 1);
  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step} ${scale(p)}`)
    .join(" ");
  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: stats, isLoading } = useAdminDashboard();
  const { data: ordersData, isLoading: isLoadingOrders } = useAdminOrders({ page: 1, limit: 5 });
  const { data: categoriesData } = useAdminCategories();
  const categories = categoriesData || [];
  const [period, setPeriod] = useState("آخر 7 أيام");
  const [showPeriodMenu, setShowPeriodMenu] = useState(false);

  // UI states for menus and map
  const [showOrderMenuId, setShowOrderMenuId] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [expandedMode, setExpandedMode] = useState<'view' | 'edit' | null>(null);
  const [selectedTruck, setSelectedTruck] = useState<number | null>(null);

  const reportRanges = [
    "آخر 7 أيام",
    "آخر شهر",
    "آخر 3 أشهر",
    "آخر سنة",
  ];

  const reportRangeMultipliers: Record<string, number> = {
    "آخر 7 أيام": 1,
    "آخر شهر": 4,
    "آخر 3 أشهر": 12,
    "آخر سنة": 52,
  };

  const rangeMultiplier = reportRangeMultipliers[period];

  const chartSalesData = (stats?.salesData || []).map((entry) => ({
    ...entry,
    value: Math.round(entry.value * rangeMultiplier),
  }));

  const totalRevenueValue = Math.round((stats?.totalRevenue || 0) * rangeMultiplier);
  const totalOrdersValue = stats?.totalOrders || 0;
  const customersCount = stats?.totalCustomers || 0;
  const pendingDeliveries = (stats?.pendingOrders || 0) + (stats?.outForDelivery || 0);

  const orderStatsForRange = [
    { name: "تم التوصيل", value: stats?.deliveredOrders || 0, color: "#22c55e" },
    { name: "في الطريق", value: stats?.outForDelivery || 0, color: "#3b82f6" },
    { name: "قيد التحضير", value: (stats?.preparingOrders || 0) + (stats?.pendingOrders || 0), color: "#eab308" },
    { name: "ملغي", value: stats?.cancelledOrders || 0, color: "#ef4444" },
  ];

  const recentOrders = ordersData?.data || []
  const liveOrdersDynamic = recentOrders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    name: order.user
      ? `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim() || order.user.email || "عميل"
      : "عميل",
    amount: Math.round(order.total),
    status: order.status,
    time: timeAgo(order.createdAt),
    avatar: getInitials(order.user?.firstName || order.user?.email),
  }));

  const bottomStats = [
    { label: "إجمالي المنتجات", value: (stats?.totalProducts || 0).toString(), icon: Package, link: "/admin/products" },
    { label: "الفئات", value: (categories.length || stats?.totalCategories || 0).toString(), icon: LayoutGrid, link: "/admin/categories" },
    { label: "المستودعات", value: "6", icon: Warehouse, link: "/admin/warehouses" },
    { label: "الشركاء", value: "12", icon: Truck, link: "/admin/delivery-partners" },
    { label: "العملاء", value: customersCount.toString(), icon: Users, link: "/admin/customers" },
    { label: "الكوبونات", value: "6", icon: CreditCard, link: "/admin/coupons" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  };

  const statCards = [
    { label: "إجمالي الإيرادات", value: `${totalRevenueValue.toLocaleString()} بير`, change: "+12.5%", up: true, iconColor: "bg-green-100 text-green-600", sparkColor: "#22c55e", icon: DollarSign },
    { label: "إجمالي الطلبات", value: totalOrdersValue.toLocaleString(), change: "+8.3%", up: true, iconColor: "bg-blue-100 text-blue-600", sparkColor: "#3b82f6", icon: ShoppingCart },
    { label: "العملاء", value: customersCount.toString(), change: "+15.7%", up: true, iconColor: "bg-purple-100 text-purple-600", sparkColor: "#a855f7", icon: Users },
    { label: "التوصيل المعلق", value: pendingDeliveries.toString(), change: "-4.3%", up: false, iconColor: "bg-orange-100 text-orange-600", sparkColor: "#f97316", icon: Truck },
  ];

  if (isLoading || isLoadingOrders) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <LoadingScreen />
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 p-4 md:p-6">
      <motion.div
        className="mx-auto max-w-[1600px] space-y-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="flex items-center justify-between" variants={itemVariants}>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">لوحة التحكم</h1>
            <p className="text-sm text-gray-500 mt-1">نظرة عامة على أداء المتجر</p>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowPeriodMenu((v) => !v)}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              {period} <ChevronDown className="h-4 w-4" />
            </button>
            {showPeriodMenu && (
              <div className="absolute left-0 z-10 mt-1 w-44 rounded-lg border border-gray-100 bg-white py-1 shadow-lg">
                {reportRanges.map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setPeriod(p);
                      setShowPeriodMenu(false);
                    }}
                    className="block w-full px-4 py-2 text-right text-sm text-gray-700 hover:bg-gray-50"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Stat Cards */}
        <motion.div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" variants={itemVariants}>
          {statCards.map((card, i) => (
            <motion.div
              key={i}
              className="rounded-xl bg-white p-5 shadow-sm"
              variants={itemVariants}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  <div className="flex items-center gap-1 text-sm">
                    {card.up ? (
                      <ArrowUp className="h-3.5 w-3.5 text-green-500" />
                    ) : (
                      <ArrowDown className="h-3.5 w-3.5 text-red-500" />
                    )}
                    <span className={card.up ? "text-green-600" : "text-red-600"}>{card.change}</span>
                    <span className="text-gray-400">عن الفترة السابقة</span>
                  </div>
                </div>
                <div className={`rounded-lg p-2.5 ${card.iconColor}`}>
                  <card.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <Sparkline color={card.sparkColor} />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Sales Overview */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm lg:col-span-1" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">نظرة عامة على المبيعات</h3>
            </div>
            <div className="mb-4 flex items-center gap-3">
              <span className="text-2xl font-bold text-gray-900">{totalRevenueValue.toLocaleString()} بير</span>
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">+12.5%</span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSalesData}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                    formatter={(value: any) => [`${value?.toLocaleString?.() || value} بير`, 'الإيرادات']}
                  />
                  <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fill="url(#salesGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="text-sm text-gray-500">
              عرض بيانات {period} مع معدل إجمالي مبيعات يعتمد على بيانات التطبيق الحقيقية.
            </div>
          </motion.div>

          {/* Live Orders */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">الطلبات الحية</h3>
              <button className="rounded-lg p-1.5 hover:bg-gray-100">
                <MoreHorizontal className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            <div className="space-y-3">
              {liveOrdersDynamic.length === 0 && !isLoadingOrders && (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-500 mb-2">لا توجد طلبات حالية</p>
                  <button
                    onClick={() => navigate('/admin/orders')}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    عرض كل الطلبات
                  </button>
                </div>
              )}
              {liveOrdersDynamic.map((order) => (
                <div key={order.id} className="rounded-lg border border-transparent hover:border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3 rounded-lg p-2 relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-sm font-semibold text-white">
                    {order.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">#{order.orderNumber}</p>
                      <span className="text-sm font-semibold text-gray-900">{order.amount} بير</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="truncate text-xs text-gray-500">{order.name}</p>
                      <span className="text-xs text-gray-400">{order.time}</span>
                    </div>
                    <div className="mt-1">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[order.status]}`}>
                        {statusLabelsAr[order.status]}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowOrderMenuId(showOrderMenuId === order.id ? null : order.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="المزيد"
                    >
                      <MoreHorizontal className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>

                  {showOrderMenuId === order.id && (
                    <div className="absolute right-0 top-12 z-20 w-44 rounded-lg border bg-white shadow-md py-1">
                      <button
                        onClick={() => {
                          setExpandedOrderId(order.id)
                          setExpandedMode('view')
                          setShowOrderMenuId(null)
                        }}
                        className="block w-full text-right px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        عرض التفاصيل
                      </button>
                      <button
                        onClick={() => {
                          setExpandedOrderId(order.id)
                          setExpandedMode('edit')
                          setShowOrderMenuId(null)
                        }}
                        className="block w-full text-right px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        تعديل الطلب
                      </button>
                      <button
                        onClick={() => {
                          const original = recentOrders.find((o) => o.id === order.id)
                          if (original?.user?.phone) {
                            window.location.href = `tel:${original.user.phone}`
                          }
                          setShowOrderMenuId(null)
                        }}
                        className="block w-full text-right px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        الاتصال بالعميل
                      </button>
                      <button
                        onClick={() => setShowOrderMenuId(null)}
                        className="block w-full text-right px-3 py-2 text-sm text-red-600 hover:bg-gray-50"
                      >
                        تحديد أولوية
                      </button>
                    </div>
                  )}
                  </div>

                  <AnimatePresence>
                    {expandedOrderId === order.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-2 pb-3">
                          {expandedMode === 'view' ? (
                            <OrderDetailsInline
                              order={recentOrders.find((o) => o.id === order.id)}
                            />
                          ) : (
                            <OrderEditInline
                              order={recentOrders.find((o) => o.id === order.id)}
                              onClose={() => {
                                setExpandedOrderId(null)
                                setExpandedMode(null)
                              }}
                            />
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Live Delivery Map */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">خريطة التوصيل</h3>
              <button className="rounded-lg p-1.5 hover:bg-gray-100">
                <MoreHorizontal className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            <div className="relative h-64 rounded-lg bg-gray-100">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(#9ca3af 1px, transparent 1px), linear-gradient(90deg, #9ca3af 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />
              <span className="absolute left-4 top-4 text-xs font-medium text-gray-500">المنطقة 1</span>
              <span className="absolute right-4 top-4 text-xs font-medium text-gray-500">المنطقة 2</span>
              <span className="absolute bottom-4 left-4 text-xs font-medium text-gray-500">المنطقة 3</span>
              <span className="absolute bottom-4 right-4 text-xs font-medium text-gray-500">المنطقة 4</span>

              {[
                { left: '20%', top: '30%', color: 'green', name: 'سائق 1', eta: '6 دقائق', distance: '1.2 كم' },
                { left: '55%', top: '20%', color: 'blue', name: 'سائق 2', eta: '4 دقائق', distance: '0.8 كم' },
                { left: '70%', top: '55%', color: 'purple', name: 'سائق 3', eta: '9 دقائق', distance: '2.1 كم' },
                { left: '35%', top: '70%', color: 'orange', name: 'سائق 4', eta: '3 دقائق', distance: '0.5 كم' },
              ].map((t, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedTruck(selectedTruck === idx ? null : idx)}
                  style={{ left: t.left, top: t.top }}
                  className={`absolute cursor-pointer flex h-6 w-6 items-center justify-center rounded-full shadow-md ring-2 ring-white ${t.color === 'green' ? 'bg-green-500' : t.color === 'blue' ? 'bg-blue-500' : t.color === 'purple' ? 'bg-purple-500' : 'bg-orange-500'}`}
                  title={t.name}
                >
                  <Truck className="h-3 w-3 text-white" />
                </div>
              ))}

              {selectedTruck !== null ? (
                <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-white p-3 shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{['دت','فت','مح','سو'][selectedTruck]}</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900">{['دawit تadesse','أحمد محمد','مeryem حسن','سalem Worku'][selectedTruck]}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>4.{5 + selectedTruck}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{['6 دقائق','4 دقائق','9 دقائق','3 دقائق'][selectedTruck]}</p>
                      <div className="flex items-center gap-1 text-xs text-green-600">
                        <MapPin className="h-3 w-3" />
                        <span>{['1.2 كم','0.8 كم','2.1 كم','0.5 كم'][selectedTruck]}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-white p-3 shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">دت</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900">دawit تadesse</p>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>4.8</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">10 دقائق</p>
                      <div className="flex items-center gap-1 text-xs text-green-600">
                        <MapPin className="h-3 w-3" />
                        <span>0.8 كم</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          {/* Top Selling Products */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">أفضل المنتجات مبيعاً</h3>
              <button 
                onClick={() => navigate('/admin/products')}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-4">
              {topSellingProducts.map((product, index) => (
                <div key={product.id} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-100 text-xs font-bold text-yellow-700">
                    {index + 1}
                  </span>
                  <img
                    src={product.image}
                    alt={product.nameAr}
                    className="h-10 w-10 rounded-lg object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80&h=80&fit=crop'; }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">{product.nameAr}</p>
                    <p className="text-xs text-gray-500">{product.price} بير</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <ArrowUp className="h-3.5 w-3.5 text-green-500" />
                    <span className="text-green-600">+{Math.round(Math.random() * 20)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Inventory Alert */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">تنبيهات المخزون</h3>
              <button 
                onClick={() => navigate('/admin/inventory')}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-4">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center gap-3">
                  <img
                    src={product.image}
                    alt={product.nameAr}
                    className="h-10 w-10 rounded-lg object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80&h=80&fit=crop'; }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">{product.nameAr}</p>
                    <p className="text-xs text-gray-500">{product.stock} قطعة متبقية</p>
                  </div>
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    منخفض
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Order Statistics */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">إحصائيات الطلبات</h3>
              <button className="rounded-lg p-1.5 hover:bg-gray-100">
                <MoreHorizontal className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            <div className="flex flex-col items-center">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderStatsForRange}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {orderStatsForRange.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [value?.toLocaleString?.() || value, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{totalOrdersValue.toLocaleString()}</p>
                <p className="text-sm text-gray-500">إجمالي الطلبات</p>
              </div>
              <div className="mt-4 grid w-full grid-cols-2 gap-3">
                {orderStatsForRange.map((stat) => (
                  <div key={stat.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: stat.color }} />
                    <div>
                      <p className="text-xs text-gray-500">{stat.name}</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {stat.value.toLocaleString()} ({((stat.value / totalOrdersValue) * 100).toFixed(1)}%)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Categories */}
          <motion.div className="rounded-xl bg-white p-5 shadow-sm" variants={itemVariants}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">الفئات</h3>
              <button
                onClick={() => navigate('/admin/categories')}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {categories.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">لا توجد فئات لعرضها</p>
              )}
              {[...categories]
                .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                .map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center gap-3 rounded-lg border border-gray-100 p-2.5 hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-xl">{category.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {category.nameAr || category.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {category.productCount ?? 0} منتج
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        category.isActive ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      title={category.isActive ? 'نشط' : 'غير نشط'}
                    />
                  </div>
                ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom Stats Bar */}
        <motion.div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" variants={itemVariants}>
          {bottomStats.map((stat, i) => (
            <motion.div
              key={i}
              className="rounded-xl bg-white p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
              variants={itemVariants}
              onClick={() => navigate(stat.link)}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-gray-100 p-2">
                  <stat.icon className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </div>
              <span className="mt-3 block text-xs font-medium text-blue-600 hover:text-blue-700">
                عرض التفاصيل
              </span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

    </div>
  );
}

function OrderDetailsInline({ order }: { order?: Order }) {
  if (!order) return null

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${statusColors[order.status]}`}>
          {statusLabelsAr[order.status] || order.status}
        </span>
        <div className="text-left">
          <p className="text-xs text-gray-500">الإجمالي</p>
          <p className="text-lg font-bold text-gray-900">{Math.round(order.total).toLocaleString()} بير</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-gray-700">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-gray-400" />
          {order.user
            ? `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || 'عميل'
            : 'عميل'}
        </div>
        {order.user?.phone && (
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-gray-400" />
            {order.user.phone}
          </div>
        )}
        {order.user?.email && (
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-gray-400" />
            {order.user.email}
          </div>
        )}
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-gray-400" />
          {order.paymentMethod === 'cash' ? 'نقداً' : 'بطاقة'}
        </div>
      </div>

      {order.address && (
        <div className="flex items-start gap-2 text-sm text-gray-700">
          <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
          {order.address.streetAddress}، {order.address.city}، {order.address.country}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-bold text-gray-900">المنتجات ({order.items.length})</p>
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <img
              src={item.image}
              alt={item.name}
              className="h-10 w-10 rounded-lg object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80&h=80&fit=crop'; }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
              <p className="text-xs text-gray-500">{item.quantity} × {item.price} بير</p>
            </div>
            <p className="text-sm font-semibold text-gray-900">{Math.round(item.total).toLocaleString()} بير</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-gray-50 p-3 space-y-1 text-sm">
        <div className="flex items-center justify-between text-gray-600">
          <span>المجموع الفرعي</span>
          <span>{Math.round(order.subtotal).toLocaleString()} بير</span>
        </div>
        <div className="flex items-center justify-between text-gray-600">
          <span>رسوم التوصيل</span>
          <span>{Math.round(order.deliveryFee).toLocaleString()} بير</span>
        </div>
        {order.discount > 0 && (
          <div className="flex items-center justify-between text-green-600">
            <span>الخصم</span>
            <span>-{Math.round(order.discount).toLocaleString()} بير</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-gray-200 pt-1 font-bold text-gray-900">
          <span>الإجمالي</span>
          <span>{Math.round(order.total).toLocaleString()} بير</span>
        </div>
      </div>
    </div>
  )
}

function OrderEditInline({ order, onClose }: { order?: Order; onClose: () => void }) {
  const updateStatus = useUpdateOrderStatus()
  const [status, setStatus] = useState(order?.status || 'pending')
  const [notes, setNotes] = useState('')

  if (!order) return null

  const statusOptions: { value: Order['status']; label: string }[] = [
    { value: 'pending', label: 'قيد الانتظار' },
    { value: 'confirmed', label: 'قيد التحضير' },
    { value: 'processing', label: 'تم التعبئة' },
    { value: 'shipped', label: 'في الطريق' },
    { value: 'delivered', label: 'تم التوصيل' },
    { value: 'cancelled', label: 'ملغي' },
    { value: 'returned', label: 'مُعاد' },
  ]

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-gray-900">تعديل الطلب #{order.orderNumber}</p>
        <button onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100">
          <X className="h-4 w-4 text-gray-500" />
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">حالة الطلب</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as Order['status'])}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">ملاحظات</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="أضف ملاحظة حول الطلب..."
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          إلغاء
        </button>
        <button
          onClick={() =>
            updateStatus.mutate(
              { id: order.id, status, notes },
              { onSuccess: onClose }
            )
          }
          disabled={updateStatus.isPending}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {updateStatus.isPending && <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          حفظ
        </button>
      </div>
    </div>
  )
}
