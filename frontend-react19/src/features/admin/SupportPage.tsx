import { useState } from 'react';
import {
  Search,
  Clock,
  CheckCircle,
  AlertCircle,
  
  
} from 'lucide-react';

interface Ticket {
  id: string;
  subject: string;
  customer: string;
  email: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  category: string;
  createdAt: string;
  lastUpdate: string;
  messages: number;
}

const tickets: Ticket[] = [
  { id: 'TKT-001', subject: 'لم يصل الطلب', customer: 'أحمد محمد', email: 'ahmed@example.com', priority: 'high', status: 'open', category: 'التوصيل', createdAt: '2025-06-29 09:00', lastUpdate: '2025-06-29 10:30', messages: 3 },
  { id: 'TKT-002', subject: 'منتج تالف', customer: 'فاطمة علي', email: 'fatima@example.com', priority: 'urgent', status: 'in_progress', category: 'الجودة', createdAt: '2025-06-28 14:00', lastUpdate: '2025-06-29 08:15', messages: 5 },
  { id: 'TKT-003', subject: 'استفسار عن الخصم', customer: 'دawit تadesse', email: 'dawit@example.com', priority: 'low', status: 'open', category: 'الفواتير', createdAt: '2025-06-28 10:00', lastUpdate: '2025-06-28 10:00', messages: 1 },
  { id: 'TKT-004', subject: 'تغيير العنوان', customer: 'هiwot Abebe', email: 'hiwot@example.com', priority: 'medium', status: 'resolved', category: 'الحساب', createdAt: '2025-06-27 16:00', lastUpdate: '2025-06-28 09:00', messages: 4 },
  { id: 'TKT-005', subject: 'مشكلة في الدفع', customer: 'يonas Kebede', email: 'yonas@example.com', priority: 'high', status: 'in_progress', category: 'الفواتير', createdAt: '2025-06-27 11:00', lastUpdate: '2025-06-28 15:00', messages: 6 },
  { id: 'TKT-006', subject: 'طلب إرجاع', customer: 'سalem Worku', email: 'salem@example.com', priority: 'medium', status: 'closed', category: 'الإرجاع', createdAt: '2025-06-26 09:00', lastUpdate: '2025-06-27 12:00', messages: 8 },
  { id: 'TKT-007', subject: 'تقييم سلبي', customer: 'مeryem حسن', email: 'meryem@example.com', priority: 'low', status: 'open', category: 'الجودة', createdAt: '2025-06-26 13:00', lastUpdate: '2025-06-26 13:00', messages: 2 },
];

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

const priorityLabels: Record<string, string> = {
  low: 'منخفض',
  medium: 'متوسط',
  high: 'عالي',
  urgent: 'عاجل',
};

const statusColors: Record<string, string> = {
  open: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700',
};

const statusLabels: Record<string, string> = {
  open: 'مفتوح',
  in_progress: 'قيد المعالجة',
  resolved: 'محلول',
  closed: 'مغلق',
};

export default function SupportPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = tickets.filter(t => {
    const matchesSearch = t.subject.includes(searchQuery) || t.customer.includes(searchQuery) || t.id.includes(searchQuery);
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || t.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const openCount = tickets.filter(t => t.status === 'open').length;
  const inProgressCount = tickets.filter(t => t.status === 'in_progress').length;
  const resolvedCount = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
  const urgentCount = tickets.filter(t => t.priority === 'urgent').length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">تذاكر الدعم</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة طلبات دعم العملاء</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-500">مفتوح</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{openCount}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">قيد المعالجة</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{inProgressCount}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">محلول</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{resolvedCount}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-sm text-gray-500">عاجل</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{urgentCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في التذاكر..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="all">جميع الحالات</option>
            <option value="open">مفتوح</option>
            <option value="in_progress">قيد المعالجة</option>
            <option value="resolved">محلول</option>
            <option value="closed">مغلق</option>
          </select>
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="all">جميع الأولويات</option>
            <option value="urgent">عاجل</option>
            <option value="high">عالي</option>
            <option value="medium">متوسط</option>
            <option value="low">منخفض</option>
          </select>
        </div>

        {/* Tickets Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-right font-medium">التذكرة</th>
                <th className="px-4 py-3 text-right font-medium">العميل</th>
                <th className="px-4 py-3 text-right font-medium">الفئة</th>
                <th className="px-4 py-3 text-right font-medium">الأولوية</th>
                <th className="px-4 py-3 text-right font-medium">الحالة</th>
                <th className="px-4 py-3 text-right font-medium">التحديث</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(ticket => (
                <tr key={ticket.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setExpandedId(expandedId === ticket.id ? null : ticket.id)}>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{ticket.subject}</p>
                      <p className="text-xs text-gray-500">{ticket.id}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                        {ticket.customer.charAt(0)}
                      </div>
                      <div>
                        <p className="text-gray-900">{ticket.customer}</p>
                        <p className="text-xs text-gray-500">{ticket.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{ticket.category}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${priorityColors[ticket.priority]}`}>
                      {priorityLabels[ticket.priority]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>
                      {statusLabels[ticket.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{ticket.lastUpdate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
