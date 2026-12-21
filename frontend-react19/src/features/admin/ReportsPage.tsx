import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Download,
  
  LineChart,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const salesData = [
  { month: 'يناير', revenue: 45000, orders: 320, customers: 180 },
  { month: 'فبراير', revenue: 52000, orders: 380, customers: 210 },
  { month: 'مارس', revenue: 48000, orders: 350, customers: 195 },
  { month: 'أبريل', revenue: 61000, orders: 420, customers: 250 },
  { month: 'مايو', revenue: 58000, orders: 400, customers: 230 },
  { month: 'يونيو', revenue: 72000, orders: 510, customers: 290 },
];

const categoryData = [
  { name: 'الفواكه', value: 28, color: '#22c55e' },
  { name: 'الخضروات', value: 22, color: '#16a34a' },
  { name: 'الألبان', value: 15, color: '#3b82f6' },
  { name: 'المخبوزات', value: 12, color: '#eab308' },
  { name: 'اللحوم', value: 10, color: '#ef4444' },
  { name: 'أخرى', value: 13, color: '#8b5cf6' },
];

const topProducts = [
  { name: 'حليب كامل الدسم', sales: 1240, revenue: 18600, growth: 12.5 },
  { name: 'موز طازج', sales: 980, revenue: 9800, growth: 8.3 },
  { name: 'دقيق أبيض', sales: 850, revenue: 12750, growth: -3.2 },
  { name: 'عدس مجروش', sales: 720, revenue: 10800, growth: 15.7 },
  { name: 'كوكاكولا 2L', sales: 650, revenue: 6500, growth: -2.1 },
];

const orderStatusData = [
  { name: 'تم التوصيل', value: 820, color: '#22c55e' },
  { name: 'قيد التحضير', value: 210, color: '#eab308' },
  { name: 'في الطريق', value: 180, color: '#3b82f6' },
  { name: 'ملغي', value: 74, color: '#ef4444' },
];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('last30');
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'products' | 'customers'>('overview');

  const totalRevenue = salesData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = salesData.reduce((sum, d) => sum + d.orders, 0);
  const totalCustomers = salesData.reduce((sum, d) => sum + d.customers, 0);
  const avgOrderValue = Math.round(totalRevenue / totalOrders);

  const tabs = [
    { id: 'overview' as const, label: 'نظرة عامة', icon: BarChart3 },
    { id: 'sales' as const, label: 'المبيعات', icon: LineChart },
    { id: 'products' as const, label: 'المنتجات', icon: Package },
    { id: 'customers' as const, label: 'العملاء', icon: Users },
  ];

  const exportReports = () => {
    let rows: any[] = [];
    if (activeTab === 'overview' || activeTab === 'sales') {
      rows = salesData.map(s => ({ month: s.month, revenue: s.revenue, orders: s.orders, customers: s.customers }));
    } else if (activeTab === 'products') {
      rows = topProducts.map(p => ({ name: p.name, sales: p.sales, revenue: p.revenue, growth: p.growth }));
    } else if (activeTab === 'customers') {
      rows = orderStatusData.map(o => ({ name: o.name, value: o.value }));
    }
    if (rows.length === 0) return;
    const header = Object.keys(rows[0]).join(',') + '\n';
    const csv = header + rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reports_${activeTab}_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التقارير والتحليلات</h1>
          <p className="text-sm text-gray-500 mt-1">تحليل الأداء والإحصائيات</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="last7">آخر 7 أيام</option>
            <option value="last30">آخر 30 يوم</option>
            <option value="last90">آخر 3 أشهر</option>
            <option value="last365">آخر سنة</option>
          </select>
          <button onClick={exportReports} className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            تصدير
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-yellow-400 text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">الإيرادات</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalRevenue.toLocaleString()} بير</p>
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +24.5% عن الشهر الماضي
          </p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">الطلبات</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalOrders.toLocaleString()}</p>
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +18.2% عن الشهر الماضي
          </p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">العملاء</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalCustomers.toLocaleString()}</p>
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +32.1% عن الشهر الماضي
          </p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-500">متوسط الطلب</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{avgOrderValue} بير</p>
          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
            <TrendingDown className="w-3 h-3" /> -2.1% عن الشهر الماضي
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Sales Chart */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">الإيرادات الشهرية</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#eab308" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">المبيعات حسب الفئة</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Order Status + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">حالة الطلبات</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                >
                  {orderStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">أفضل المنتجات مبيعاً</h3>
          <div className="space-y-3">
            {topProducts.map((product, index) => (
              <div key={index} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-700 font-bold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.sales.toLocaleString()} مبيعة</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{product.revenue.toLocaleString()} بير</p>
                  <p className={`text-xs flex items-center gap-1 ${product.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.growth > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {product.growth > 0 ? '+' : ''}{product.growth}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
