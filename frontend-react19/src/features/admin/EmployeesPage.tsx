import { useState } from 'react';
import {
  UserCog,
  Plus,
  Search,
  Phone,
  Calendar,
  Shield,
  CheckCircle,
} from 'lucide-react';

interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  joinDate: string;
  status: 'active' | 'inactive' | 'on_leave';
  avatar: string;
  lastActive: string;
}

const employees: Employee[] = [
  { id: 1, name: 'أحمد محمد', email: 'ahmed@skeystore.com', phone: '+251 911 111 111', role: 'مدير', department: 'الإدارة', joinDate: '2022-01-10', status: 'active', avatar: 'أ', lastActive: 'الآن' },
  { id: 2, name: 'فاطمة علي', email: 'fatima@skeystore.com', phone: '+251 922 222 222', role: 'مديرة مبيعات', department: 'المبيعات', joinDate: '2022-03-15', status: 'active', avatar: 'ف', lastActive: '5 دقائق' },
  { id: 3, name: 'دawit تadesse', email: 'dawit@skeystore.com', phone: '+251 933 333 333', role: 'مشرف مخزون', department: 'المخزون', joinDate: '2022-06-20', status: 'active', avatar: 'د', lastActive: '30 دقيقة' },
  { id: 4, name: 'هiwot Abebe', email: 'hiwot@skeystore.com', phone: '+251 944 444 444', role: 'مديرة دعم', department: 'الدعم', joinDate: '2023-01-05', status: 'active', avatar: 'ه', lastActive: '1 ساعة' },
  { id: 5, name: 'يonas Kebede', email: 'yonas@skeystore.com', phone: '+251 955 555 555', role: 'سائق توصيل', department: 'التوصيل', joinDate: '2023-04-10', status: 'on_leave', avatar: 'ي', lastActive: '2 يوم' },
  { id: 6, name: 'سalem Worku', email: 'salem@skeystore.com', phone: '+251 966 666 666', role: 'محاسب', department: 'المالية', joinDate: '2023-08-01', status: 'active', avatar: 'س', lastActive: '3 ساعات' },
  { id: 7, name: 'مeryem حسن', email: 'meryem@skeystore.com', phone: '+251 977 777 777', role: 'مسؤولة تسويق', department: 'التسويق', joinDate: '2024-01-15', status: 'active', avatar: 'م', lastActive: '10 دقائق' },
  { id: 8, name: 'تigist Bekele', email: 'tigist@skeystore.com', phone: '+251 988 888 888', role: 'مطور', department: 'IT', joinDate: '2024-03-20', status: 'inactive', avatar: 'ت', lastActive: '1 أسبوع' },
];

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-700',
  on_leave: 'bg-yellow-100 text-yellow-700',
};

const statusLabels: Record<string, string> = {
  active: 'نشط',
  inactive: 'غير نشط',
  on_leave: 'في إجازة',
};

const departmentColors: Record<string, string> = {
  'الإدارة': 'bg-purple-50 text-purple-700',
  'المبيعات': 'bg-blue-50 text-blue-700',
  'المخزون': 'bg-orange-50 text-orange-700',
  'الدعم': 'bg-green-50 text-green-700',
  'التوصيل': 'bg-yellow-50 text-yellow-700',
  'المالية': 'bg-pink-50 text-pink-700',
  'التسويق': 'bg-indigo-50 text-indigo-700',
  'IT': 'bg-gray-50 text-gray-700',
};

export default function EmployeesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filtered = employees.filter(e => {
    const matchesSearch = e.name.includes(searchQuery) || e.email.includes(searchQuery) || e.role.includes(searchQuery);
    const matchesDept = filterDepartment === 'all' || e.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || e.status === filterStatus;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const activeCount = employees.filter(e => e.status === 'active').length;
  const totalDepartments = new Set(employees.map(e => e.department)).size;

  const departments = ['all', ...new Set(employees.map(e => e.department))];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الموظفين</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة فريق العمل والموظفين</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          موظف جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <UserCog className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي الموظفين</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">نشطين</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{activeCount}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">الأقسام</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalDepartments}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في الموظفين..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
          <select
            value={filterDepartment}
            onChange={e => setFilterDepartment(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            {departments.map(d => (
              <option key={d} value={d}>{d === 'all' ? 'جميع الأقسام' : d}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="all">جميع الحالات</option>
            <option value="active">نشط</option>
            <option value="inactive">غير نشط</option>
            <option value="on_leave">في إجازة</option>
          </select>
        </div>

        {/* Employees Grid */}
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(employee => (
            <div
              key={employee.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg font-bold">
                    {employee.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{employee.name}</p>
                    <p className="text-sm text-gray-500">{employee.role}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[employee.status]}`}>
                  {statusLabels[employee.status]}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {employee.phone}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  منذ {employee.joinDate}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${departmentColors[employee.department] || 'bg-gray-50 text-gray-700'}`}>
                  {employee.department}
                </span>
                <span className="text-xs text-gray-400">{employee.lastActive}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
