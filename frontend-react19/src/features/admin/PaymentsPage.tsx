import { useMemo, useState } from 'react';
import {
  Search,
  Calendar,
  CheckCircle,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAdminOrders } from '../../hooks/useAdminOrders';
import type { Order } from '../../types';

type PaymentMethod = 'telebirr' | 'cbe_birr' | 'card' | 'cash';
type PaymentStatus = 'completed' | 'pending' | 'failed' | 'refunded';

interface Payment {
  id: string;
  orderId: string;
  customer: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  type: 'incoming' | 'outgoing' | 'refund';
}

function mapPaymentMethod(method?: string): PaymentMethod {
  const normalized = method?.toLowerCase() || 'cash';
  if (normalized.includes('telebirr')) return 'telebirr';
  if (normalized.includes('cbe')) return 'cbe_birr';
  if (normalized.includes('card') || normalized.includes('credit') || normalized.includes('bank')) return 'card';
  return 'cash';
}

function mapPaymentStatus(order: Order): PaymentStatus {
  if (order.status === 'cancelled') return 'failed';
  if (order.paymentStatus === 'refunded' || order.status === 'returned') return 'refunded';
  if (order.paymentStatus === 'paid' || order.paymentStatus === undefined) {
    // Cash orders are paid on delivery; until delivered treat as pending
    if (order.paymentMethod?.toLowerCase() === 'cash' && order.status !== 'delivered') {
      return 'pending';
    }
    return 'completed';
  }
  return order.paymentStatus || 'pending';
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const methodLabels: Record<PaymentMethod, string> = {
  telebirr: 'Telebirr',
  cbe_birr: 'CBE Birr',
  card: 'بطاقة بنكية',
  cash: 'نقدي',
};

const methodIcons: Record<PaymentMethod, string> = {
  telebirr: '💳',
  cbe_birr: '🏦',
  card: '💳',
  cash: '💵',
};

const statusColors: Record<PaymentStatus, string> = {
  completed: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-purple-100 text-purple-700',
};

const statusLabels: Record<PaymentStatus, string> = {
  completed: 'مكتمل',
  pending: 'معلق',
  failed: 'فاشل',
  refunded: 'مسترجع',
};

const typeIcons: Record<string, React.ReactNode> = {
  incoming: <ArrowDownLeft className="w-4 h-4 text-green-600" />,
  outgoing: <ArrowUpRight className="w-4 h-4 text-red-600" />,
  refund: <ArrowUpRight className="w-4 h-4 text-purple-600" />,
};

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');

  const { data, isLoading, error } = useAdminOrders({ limit: 1000 });
  const orders = data?.data || [];

  const payments = useMemo<Payment[]>(() => {
    return orders.map((order) => {
      const status = mapPaymentStatus(order);
      const type: Payment['type'] = status === 'refunded' ? 'refund' : 'incoming';
      return {
        id: `PAY-${order.id}`,
        orderId: order.orderNumber,
        customer: `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim() || '—',
        amount: Number(order.total),
        method: mapPaymentMethod(order.paymentMethod),
        status,
        date: formatDate(order.createdAt),
        type,
      };
    });
  }, [orders]);

  const filtered = payments.filter((p) => {
    const matchesSearch =
      p.customer.includes(searchQuery) ||
      p.id.includes(searchQuery) ||
      p.orderId.includes(searchQuery);
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchesMethod = filterMethod === 'all' || p.method === filterMethod;
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const totalIncoming = payments
    .filter((p) => p.type === 'incoming' && p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRefunded = payments
    .filter((p) => p.status === 'refunded')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);
  const completedCount = payments.filter((p) => p.status === 'completed').length;

  const exportPayments = () => {
    const rows = filtered.map((p) => ({
      id: p.id,
      orderId: p.orderId,
      customer: p.customer,
      amount: p.amount,
      method: p.method,
      status: p.status,
      date: p.date,
      type: p.type,
    }));
    const header = Object.keys(rows[0] || {}).join(',') + '\n';
    const csv =
      header +
      rows
        .map((r) =>
          Object.values(r)
            .map((v) => `"${String(v).replace(/"/g, '""')}"`)
            .join(',')
        )
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">المدفوعات</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة المعاملات المالية والدفعات المرتبطة بالطلبات</p>
        </div>
        <button
          onClick={exportPayments}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          تصدير
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <ArrowDownLeft className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">الإيرادات</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalIncoming.toLocaleString()} بير</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-500">معلق</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{pendingAmount.toLocaleString()} بير</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">مسترجع</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalRefunded.toLocaleString()} بير</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">مكتمل</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{completedCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في المدفوعات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="all">جميع الحالات</option>
            <option value="completed">مكتمل</option>
            <option value="pending">معلق</option>
            <option value="failed">فاشل</option>
            <option value="refunded">مسترجع</option>
          </select>
          <select
            value={filterMethod}
            onChange={(e) => setFilterMethod(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="all">جميع الطرق</option>
            <option value="telebirr">Telebirr</option>
            <option value="cbe_birr">CBE Birr</option>
            <option value="card">بطاقة بنكية</option>
            <option value="cash">نقدي</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-12 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
            </div>
          ) : error ? (
            <div className="p-12 text-center text-red-600">
              <AlertCircle className="w-10 h-10 mx-auto mb-3" />
              <p>فشل تحميل المدفوعات</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-right font-medium">العملية</th>
                  <th className="px-4 py-3 text-right font-medium">العميل</th>
                  <th className="px-4 py-3 text-right font-medium">المبلغ</th>
                  <th className="px-4 py-3 text-right font-medium">الطريقة</th>
                  <th className="px-4 py-3 text-right font-medium">الحالة</th>
                  <th className="px-4 py-3 text-right font-medium">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                          {typeIcons[payment.type]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{payment.id}</p>
                          <p className="text-xs text-gray-500">{payment.orderId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{payment.customer}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-medium ${
                          payment.type === 'refund' ? 'text-purple-600' : 'text-gray-900'
                        }`}
                      >
                        {payment.type === 'refund' ? '-' : '+'}
                        {payment.amount.toLocaleString()} بير
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        <span>{methodIcons[payment.method]}</span>
                        {methodLabels[payment.method]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[payment.status]}`}
                      >
                        {statusLabels[payment.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {payment.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
