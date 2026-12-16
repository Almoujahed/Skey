import { useState } from 'react';
import {
  Megaphone,
  Plus,
  Search,
  Mail,
  Send,
  Users,
  Eye,
  MousePointerClick,
  Calendar,
  Edit2,
  Trash2,
  Image,
} from 'lucide-react';

interface Campaign {
  id: number;
  name: string;
  type: 'email' | 'push' | 'social' | 'banner';
  status: 'active' | 'scheduled' | 'ended' | 'draft';
  audience: string;
  sent: number;
  opened: number;
  clicked: number;
  startDate: string;
  endDate: string;
  image: string;
}

const campaigns: Campaign[] = [
  { id: 1, name: 'تخفيضات نهاية الشهر', type: 'email', status: 'active', audience: 'جميع العملاء', sent: 15420, opened: 8930, clicked: 3240, startDate: '2025-06-25', endDate: '2025-06-30', image: 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=200&h=100&fit=crop' },
  { id: 2, name: 'عرض المنتجات الجديدة', type: 'push', status: 'active', audience: 'المشتركين', sent: 8200, opened: 4100, clicked: 1850, startDate: '2025-06-28', endDate: '2025-07-05', image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=100&fit=crop' },
  { id: 3, name: 'حملة العودة للتسوق', type: 'social', status: 'scheduled', audience: 'غير نشطين', sent: 0, opened: 0, clicked: 0, startDate: '2025-07-01', endDate: '2025-07-10', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=200&h=100&fit=crop' },
  { id: 4, name: 'عروض البقالة الأسبوعية', type: 'banner', status: 'ended', audience: 'جميع العملاء', sent: 25000, opened: 15000, clicked: 5200, startDate: '2025-06-15', endDate: '2025-06-22', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=100&fit=crop' },
  { id: 5, name: 'برنامج الولاء', type: 'email', status: 'draft', audience: 'VIP', sent: 0, opened: 0, clicked: 0, startDate: '2025-07-15', endDate: '2025-07-30', image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=200&h=100&fit=crop' },
];

const typeIcons: Record<string, React.ReactNode> = {
  email: <Mail className="w-4 h-4" />,
  push: <Send className="w-4 h-4" />,
  social: <Users className="w-4 h-4" />,
  banner: <Image className="w-4 h-4" />,
};

const typeLabels: Record<string, string> = {
  email: 'بريد إلكتروني',
  push: 'إشعار',
  social: 'وسائل التواصل',
  banner: 'بانر',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  scheduled: 'bg-blue-100 text-blue-700',
  ended: 'bg-gray-100 text-gray-700',
  draft: 'bg-yellow-100 text-yellow-700',
};

const statusLabels: Record<string, string> = {
  active: 'نشط',
  scheduled: 'مجدول',
  ended: 'منتهي',
  draft: 'مسودة',
};

export default function MarketingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof Campaign>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [list, setList] = useState<Campaign[]>(campaigns);
  const [showAdd, setShowAdd] = useState(false);
  const [editCampaign, setEditCampaign] = useState<Campaign | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const filtered = list.filter(c => {
    const matchesSearch = c.name.includes(searchQuery) || c.audience.includes(searchQuery);
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortDirection === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
  });

  const handleSort = (field: keyof Campaign) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const totalSent = list.reduce((sum, c) => sum + c.sent, 0);
  const totalOpened = list.reduce((sum, c) => sum + c.opened, 0);
  const totalClicked = list.reduce((sum, c) => sum + c.clicked, 0);
  const activeCampaigns = list.filter(c => c.status === 'active').length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التسويق</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة الحملات التسويقية والإعلانات</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          حملة جديدة
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">الحملات النشطة</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{activeCampaigns}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <Send className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي الإرسال</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalSent.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">معدل الفتح</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0}%</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <MousePointerClick className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-500">معدل النقر</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في الحملات..."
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
            <option value="active">نشط</option>
            <option value="scheduled">مجدول</option>
            <option value="ended">منتهي</option>
            <option value="draft">مسودة</option>
          </select>
        </div>

        {/* Campaigns Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-right font-medium cursor-pointer" onClick={() => handleSort('name')}>الحملة</th>
                <th className="px-4 py-3 text-right font-medium">النوع</th>
                <th className="px-4 py-3 text-right font-medium">الجمهور</th>
                <th className="px-4 py-3 text-right font-medium">الإحصائيات</th>
                <th className="px-4 py-3 text-right font-medium">الحالة</th>
                <th className="px-4 py-3 text-right font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sorted.map(campaign => (
                <tr key={campaign.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                        <img src={campaign.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{campaign.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {campaign.startDate} - {campaign.endDate}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      {typeIcons[campaign.type]}
                      {typeLabels[campaign.type]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{campaign.audience}</td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <Send className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-600">{campaign.sent.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Eye className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-600">{campaign.opened.toLocaleString()} ({campaign.sent > 0 ? Math.round((campaign.opened / campaign.sent) * 100) : 0}%)</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <MousePointerClick className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-600">{campaign.clicked.toLocaleString()} ({campaign.sent > 0 ? Math.round((campaign.clicked / campaign.sent) * 100) : 0}%)</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[campaign.status]}`}>
                      {statusLabels[campaign.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setEditCampaign(campaign)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title="تعديل">
                        <Edit2 className="w-4 h-4 text-gray-500" />
                      </button>
                      <button onClick={() => setDeleteId(campaign.id)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title="حذف">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Add/Edit/Delete Modals */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">حملة جديدة</h3>
            <CampaignForm onSubmit={(c) => { setList(prev => [{ ...c, id: Math.max(0, ...prev.map(p => p.id)) + 1 }, ...prev]); setShowAdd(false); }} onCancel={() => setShowAdd(false)} />
          </div>
        </div>
      )}

      {editCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditCampaign(null)}>
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">تعديل الحملة</h3>
            <CampaignForm initial={editCampaign} onSubmit={(c) => { setList(prev => prev.map(p => p.id === c.id ? c : p)); setEditCampaign(null); }} onCancel={() => setEditCampaign(null)} />
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-2">حذف الحملة</h3>
            <p className="text-sm text-gray-500 mb-4">هل أنت متأكد من حذف هذه الحملة؟</p>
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

function CampaignForm({ initial, onSubmit, onCancel }: { initial?: Campaign | null; onSubmit: (c: Campaign) => void; onCancel: () => void }) {
  const [form, setForm] = useState<Campaign>(initial ?? { id: 0, name: '', type: 'email', status: 'draft', audience: '', sent: 0, opened: 0, clicked: 0, startDate: '', endDate: '', image: '' })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
      <div>
        <label className="text-sm text-gray-600">الاسم</label>
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Campaign['type'] })} className="mt-1 p-2 border rounded">
          <option value="email">بريد إلكتروني</option>
          <option value="push">إشعار</option>
          <option value="social">وسائل التواصل</option>
          <option value="banner">بانر</option>
        </select>
        <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Campaign['status'] })} className="mt-1 p-2 border rounded">
          <option value="active">نشط</option>
          <option value="scheduled">مجدول</option>
          <option value="ended">منتهي</option>
          <option value="draft">مسودة</option>
        </select>
      </div>
      <div>
        <label className="text-sm text-gray-600">الجمهور</label>
        <input value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">إلغاء</button>
        <button type="submit" className="px-4 py-2 bg-yellow-500 text-white rounded">حفظ</button>
      </div>
    </form>
  )
}
