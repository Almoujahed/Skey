import { useState } from 'react';
import {
  Shield,
  Plus,
  Search,
  Check,
  X,
  Users,
  Edit2,
  Trash2,
} from 'lucide-react';

interface Permission {
  module: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface Role {
  id: number;
  name: string;
  description: string;
  users: number;
  permissions: Permission[];
}

const defaultPermissions: Permission[] = [
  { module: 'الداشبورد', view: true, create: false, edit: false, delete: false },
  { module: 'الطلبات', view: true, create: true, edit: true, delete: false },
  { module: 'المنتجات', view: true, create: true, edit: true, delete: true },
  { module: 'الفئات', view: true, create: true, edit: true, delete: true },
  { module: 'المخزون', view: true, create: false, edit: true, delete: false },
  { module: 'العملاء', view: true, create: false, edit: true, delete: false },
  { module: 'الموظفين', view: true, create: false, edit: false, delete: false },
  { module: 'التقارير', view: true, create: false, edit: false, delete: false },
  { module: 'الإعدادات', view: true, create: false, edit: false, delete: false },
];

const roles: Role[] = [
  {
    id: 1,
    name: 'Super Admin',
    description: 'صلاحيات كاملة على جميع أقسام النظام',
    users: 1,
    permissions: defaultPermissions.map(p => ({ ...p, create: true, edit: true, delete: true })),
  },
  {
    id: 2,
    name: 'مدير المتجر',
    description: 'إدارة المنتجات والطلبات والمخزون',
    users: 2,
    permissions: defaultPermissions.map(p =>
      p.module === 'الموظفين' || p.module === 'الإعدادات'
        ? { ...p, create: false, edit: false, delete: false }
        : p.module === 'المنتجات' || p.module === 'الطلبات' || p.module === 'المخزون'
        ? { ...p, create: true, edit: true, delete: true }
        : p
    ),
  },
  {
    id: 3,
    name: 'مشرف الدعم',
    description: 'إدارة تذاكر الدعم والعملاء',
    users: 3,
    permissions: defaultPermissions.map(p =>
      p.module === 'الداشبورد' || p.module === 'العملاء'
        ? { ...p, view: true }
        : { ...p, view: false, create: false, edit: false, delete: false }
    ),
  },
  {
    id: 4,
    name: 'محاسب',
    description: 'الوصول للتقارير المالية والمدفوعات',
    users: 2,
    permissions: defaultPermissions.map(p =>
      p.module === 'التقارير' || p.module === 'الداشبورد'
        ? { ...p, view: true }
        : { ...p, view: false, create: false, edit: false, delete: false }
    ),
  },
  {
    id: 5,
    name: 'مشرف مخزون',
    description: 'إدارة المخزون والمنتجات',
    users: 2,
    permissions: defaultPermissions.map(p =>
      p.module === 'المخزون' || p.module === 'المنتجات' || p.module === 'الفئات'
        ? { ...p, view: true, create: false, edit: true, delete: false }
        : p.module === 'الداشبورد'
        ? { ...p, view: true }
        : { ...p, view: false, create: false, edit: false, delete: false }
    ),
  },
];

export default function RolesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRole, setExpandedRole] = useState<number | null>(1);
  const [rolesState, setRolesState] = useState<Role[]>(roles);
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRole, setNewRole] = useState<Role>({
    id: Math.max(0, ...roles.map(r => r.id)) + 1,
    name: '',
    description: '',
    users: 0,
    permissions: defaultPermissions.map(p => ({ ...p, view: false, create: false, edit: false, delete: false })),
  });

  const filtered = rolesState.filter(r =>
    r.name.includes(searchQuery) || r.description.includes(searchQuery)
  );

  const totalUsers = rolesState.reduce((sum, r) => sum + r.users, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الأدوار والصلاحيات</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة أدوار المستخدمين والصلاحيات</p>
        </div>
        <button onClick={() => {
            setShowAddRole(true);
            setNewRole({
              id: Math.max(0, ...rolesState.map(r => r.id)) + 1,
              name: '',
              description: '',
              users: 0,
              permissions: defaultPermissions.map(p => ({ ...p, view: false, create: false, edit: false, delete: false })),
            });
          }} className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          دور جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي الأدوار</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{roles.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">المستخدمين</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في الأدوار..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
        </div>

        {/* Roles List */}
        <div className="divide-y divide-gray-100">
          {filtered.map(role => (
            <div key={role.id} className="p-4">
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedRole(expandedRole === role.id ? null : role.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{role.name}</p>
                    <p className="text-sm text-gray-500">{role.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                    {role.users} مستخدم
                  </span>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>

              {expandedRole === role.id && (
                <div className="mt-4 overflow-hidden">
                  <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-gray-600">
                          <th className="px-3 py-2 text-right font-medium">الوحدة</th>
                          <th className="px-3 py-2 text-center font-medium">عرض</th>
                          <th className="px-3 py-2 text-center font-medium">إنشاء</th>
                          <th className="px-3 py-2 text-center font-medium">تعديل</th>
                          <th className="px-3 py-2 text-center font-medium">حذف</th>
                        </tr>
                      </thead>
                      <tbody>
                        {role.permissions.map((perm, idx) => (
                          <tr key={idx} className="border-t border-gray-100">
                            <td className="px-3 py-2 text-gray-900">{perm.module}</td>
                            <td className="px-3 py-2 text-center">
                              {perm.view ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <X className="w-4 h-4 text-red-400 mx-auto" />}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {perm.create ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <X className="w-4 h-4 text-red-400 mx-auto" />}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {perm.edit ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <X className="w-4 h-4 text-red-400 mx-auto" />}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {perm.delete ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <X className="w-4 h-4 text-red-400 mx-auto" />}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showAddRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAddRole(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">إضافة دور جديد</h3>
                <p className="text-sm text-gray-500">أنشئ دوراً جديداً وحدّد صلاحياته.</p>
              </div>
              <button onClick={() => setShowAddRole(false)} className="text-gray-500 hover:text-gray-900">إغلاق</button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">اسم الدور</label>
                <input
                  type="text"
                  value={newRole.name}
                  onChange={e => setNewRole({ ...newRole, name: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg"
                  placeholder="مثال: مدير تسويق"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">وصف الدور</label>
                <input
                  type="text"
                  value={newRole.description}
                  onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-lg"
                  placeholder="مثال: إدارة الحملات والعروض الترويجية"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">عدد المستخدمين</label>
                <input
                  type="number"
                  min={0}
                  value={newRole.users}
                  onChange={e => setNewRole({ ...newRole, users: Number(e.target.value) })}
                  className="w-full p-3 border border-gray-200 rounded-lg"
                />
              </div>
            </div>
            <div className="mt-6">
              <h4 className="text-base font-semibold text-gray-900 mb-3">صلاحيات الوحدة</h4>
              <div className="grid grid-cols-1 gap-3">
                {newRole.permissions.map((perm, idx) => (
                  <div key={perm.module} className="rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-medium text-gray-900">{perm.module}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>عرض</span>
                        <span>إنشاء</span>
                        <span>تعديل</span>
                        <span>حذف</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {(['view','create','edit','delete'] as const).map(key => (
                        <label key={key} className="inline-flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={perm[key]}
                            onChange={() => {
                              const updated = [...newRole.permissions];
                              updated[idx] = { ...updated[idx], [key]: !updated[idx][key] };
                              setNewRole({ ...newRole, permissions: updated });
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowAddRole(false)} className="px-4 py-2 border rounded-lg text-sm text-gray-700">إلغاء</button>
              <button
                onClick={() => {
                  if (!newRole.name.trim()) return;
                  const nextRole = { ...newRole, id: Math.max(0, ...rolesState.map(r => r.id)) + 1 };
                  setRolesState(prev => [nextRole, ...prev]);
                  setShowAddRole(false);
                  setExpandedRole(nextRole.id);
                  setNewRole({
                    id: nextRole.id + 1,
                    name: '',
                    description: '',
                    users: 0,
                    permissions: defaultPermissions.map(p => ({ ...p, view: false, create: false, edit: false, delete: false })),
                  });
                }}
                className="px-4 py-2 bg-yellow-400 text-black rounded-lg text-sm font-medium"
              >
                حفظ الدور
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
