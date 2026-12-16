import { useState } from 'react';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Phone,
  Package,
  Truck,
  Users,
  ChevronDown,
  ChevronUp,
  Edit2,
  Trash2,
} from 'lucide-react';

interface Warehouse {
  id: number;
  name: string;
  location: string;
  city: string;
  manager: string;
  phone: string;
  products: number;
  capacity: number;
  used: number;
  status: 'active' | 'maintenance' | 'full';
}

const warehouses: Warehouse[] = [
  { id: 1, name: 'المستودع الرئيسي', location: 'شارع بole، منطقة بي', city: 'أديس أبابا', manager: 'أحمد محمد', phone: '+251 911 234 567', products: 1240, capacity: 5000, used: 3200, status: 'active' },
  { id: 2, name: 'مستودع بishoftu', location: 'منطقة بishoftu الصناعية', city: 'بishoftu', manager: 'فاطمة علي', phone: '+251 922 345 678', products: 890, capacity: 3000, used: 2800, status: 'full' },
  { id: 3, name: 'مستودع أكسوم', location: 'شارع الملك Ezana', city: 'أكسوم', manager: 'دawit تadesse', phone: '+251 933 456 789', products: 450, capacity: 2000, used: 900, status: 'active' },
  { id: 4, name: 'مستودع جondar', location: 'منطقة السوق المركزي', city: 'جondar', manager: 'هiwot Abebe', phone: '+251 944 567 890', products: 320, capacity: 1500, used: 450, status: 'active' },
  { id: 5, name: 'مستودع Dire Dawa', location: 'المنطقة الصناعية', city: 'Dire Dawa', manager: 'يonas Kebede', phone: '+251 955 678 901', products: 210, capacity: 1500, used: 1200, status: 'maintenance' },
  { id: 6, name: 'مستودع Bahir Dar', location: 'شارع بحيرة تانا', city: 'Bahir Dar', manager: 'سalem Worku', phone: '+251 966 789 012', products: 380, capacity: 2000, used: 760, status: 'active' },
];

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  maintenance: 'bg-yellow-100 text-yellow-700',
  full: 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
  active: 'نشط',
  maintenance: 'صيانة',
  full: 'ممتلئ',
};

function WarehouseForm({ initial, onSubmit, onCancel }: { initial?: Warehouse | null; onSubmit: (w: Warehouse) => void; onCancel: () => void }) {
  const [form, setForm] = useState<Warehouse>(initial ?? { id: 0, name: '', location: '', city: '', manager: '', phone: '', products: 0, capacity: 0, used: 0, status: 'active' });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
      <div>
        <label className="text-sm text-gray-600">الاسم</label>
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div>
        <label className="text-sm text-gray-600">المدينة</label>
        <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div>
        <label className="text-sm text-gray-600">الموقع</label>
        <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm text-gray-600">المدير</label>
          <input value={form.manager} onChange={e => setForm({ ...form, manager: e.target.value })} className="w-full mt-1 p-2 border rounded" />
        </div>
        <div>
          <label className="text-sm text-gray-600">الهاتف</label>
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full mt-1 p-2 border rounded" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <input type="number" value={form.products} onChange={e => setForm({ ...form, products: Number(e.target.value) })} className="mt-1 p-2 border rounded" placeholder="المنتجات" />
        <input type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: Number(e.target.value) })} className="mt-1 p-2 border rounded" placeholder="السعة" />
        <input type="number" value={form.used} onChange={e => setForm({ ...form, used: Number(e.target.value) })} className="mt-1 p-2 border rounded" placeholder="المستخدمة" />
      </div>
      <div>
        <label className="text-sm text-gray-600">الحالة</label>
        <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Warehouse['status'] })} className="w-full mt-1 p-2 border rounded">
          <option value="active">نشط</option>
          <option value="maintenance">صيانة</option>
          <option value="full">ممتلئ</option>
        </select>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">إلغاء</button>
        <button type="submit" className="px-4 py-2 bg-yellow-500 text-white rounded">حفظ</button>
      </div>
    </form>
  )
}

export default function WarehousesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof Warehouse>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [list, setList] = useState<Warehouse[]>(warehouses);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editWarehouse, setEditWarehouse] = useState<Warehouse | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const filtered = list.filter(w =>
    w.name.includes(searchQuery) ||
    w.city.includes(searchQuery) ||
    w.manager.includes(searchQuery)
  );

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortDirection === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
  });

  const handleSort = (field: keyof Warehouse) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const totalProducts = list.reduce((sum, w) => sum + w.products, 0);
  const totalCapacity = list.reduce((sum, w) => sum + w.capacity, 0);
  const totalUsed = list.reduce((sum, w) => sum + w.used, 0);
  const activeCount = list.filter(w => w.status === 'active').length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">المستودعات</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة مستودعات التخزين والتوزيع</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          إضافة مستودع
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">المستودعات</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{list.length}</p>
          <p className="text-xs text-green-600 mt-1">{activeCount} نشط</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي المنتجات</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalProducts.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">في جميع المستودعات</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Truck className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">السعة الكلية</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalCapacity.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">وحدة تخزين</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-500">الاستخدام</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{Math.round((totalUsed / totalCapacity) * 100)}%</p>
          <p className="text-xs text-gray-400 mt-1">{totalUsed.toLocaleString()} مستخدمة</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في المستودعات..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-right font-medium cursor-pointer hover:text-gray-900" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">الاسم {sortField === 'name' && (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>)}</div>
                </th>
                <th className="px-4 py-3 text-right font-medium">الموقع</th>
                <th className="px-4 py-3 text-right font-medium cursor-pointer hover:text-gray-900" onClick={() => handleSort('products')}>
                  <div className="flex items-center gap-1">المنتجات {sortField === 'products' && (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>)}</div>
                </th>
                <th className="px-4 py-3 text-right font-medium">السعة</th>
                <th className="px-4 py-3 text-right font-medium">الحالة</th>
                <th className="px-4 py-3 text-right font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sorted.map(warehouse => {
                const isExpanded = expandedId === warehouse.id;
                const usagePercent = Math.round((warehouse.used / warehouse.capacity) * 100);
                return (
                  <>
                    <tr key={warehouse.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : warehouse.id)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                            <Building2 className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{warehouse.name}</p>
                            <p className="text-xs text-gray-500">{warehouse.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          {warehouse.location}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-900 font-medium">{warehouse.products.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <div className="w-24">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>{usagePercent}%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${usagePercent > 90 ? 'bg-red-500' : usagePercent > 70 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${usagePercent}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[warehouse.status]}`}>
                          {statusLabels[warehouse.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" onClick={e => { e.stopPropagation(); setEditWarehouse(warehouse); }} title="تعديل">
                            <Edit2 className="w-4 h-4 text-gray-500" />
                          </button>
                          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" onClick={e => { e.stopPropagation(); setDeleteId(warehouse.id); }} title="حذف">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={6} className="px-4 py-4 bg-gray-50">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-white rounded-lg p-4 border border-gray-100">
                              <p className="text-xs text-gray-500 mb-1">المدير</p>
                              <p className="font-medium text-gray-900 flex items-center gap-2">
                                <Users className="w-4 h-4 text-gray-400" />
                                {warehouse.manager}
                              </p>
                            </div>
                            <div className="bg-white rounded-lg p-4 border border-gray-100">
                              <p className="text-xs text-gray-500 mb-1">الهاتف</p>
                              <p className="font-medium text-gray-900 flex items-center gap-2">
                                <Phone className="w-4 h-4 text-gray-400" />
                                {warehouse.phone}
                              </p>
                            </div>
                            <div className="bg-white rounded-lg p-4 border border-gray-100">
                              <p className="text-xs text-gray-500 mb-1">التفاصيل</p>
                              <p className="text-sm text-gray-700">مستخدم: {warehouse.used.toLocaleString()} / {warehouse.capacity.toLocaleString()}</p>
                              <p className="text-sm text-gray-700">متاح: {(warehouse.capacity - warehouse.used).toLocaleString()}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">إضافة مستودع جديد</h3>
            <WarehouseForm onSubmit={(data) => {
              setList(prev => [{ ...data, id: Math.max(0, ...prev.map(p => p.id)) + 1 }, ...prev]);
              setShowAddModal(false);
            }} onCancel={() => setShowAddModal(false)} />
          </div>
        </div>
      )}

      {editWarehouse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditWarehouse(null)}>
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">تعديل المستودع</h3>
            <WarehouseForm initial={editWarehouse} onSubmit={(data) => {
              setList(prev => prev.map(p => p.id === data.id ? data : p));
              setEditWarehouse(null);
            }} onCancel={() => setEditWarehouse(null)} />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-2">حذف المستودع</h3>
            <p className="text-sm text-gray-500 mb-4">هل أنت متأكد من حذف هذا المستودع؟</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 rounded-lg border">إلغاء</button>
              <button onClick={() => { setList(prev => prev.filter(p => p.id !== deleteId)); setDeleteId(null); }} className="px-4 py-2 rounded-lg bg-red-600 text-white">حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
