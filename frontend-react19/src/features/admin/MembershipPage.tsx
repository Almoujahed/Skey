import { useState } from 'react';
import {
  Crown,
  Star,
  Gem,
  Medal,
  Users,
  Gift,
  TrendingUp,
  Search,
} from 'lucide-react';

interface Member {
  id: number;
  name: string;
  email: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  points: number;
  totalSpent: number;
  orders: number;
  joinDate: string;
  lastOrder: string;
}

const members: Member[] = [
  { id: 1, name: 'أحمد محمد', email: 'ahmed@example.com', tier: 'platinum', points: 15420, totalSpent: 12500, orders: 89, joinDate: '2023-01-15', lastOrder: '2025-06-28' },
  { id: 2, name: 'فاطمة علي', email: 'fatima@example.com', tier: 'gold', points: 8750, totalSpent: 8200, orders: 56, joinDate: '2023-03-20', lastOrder: '2025-06-27' },
  { id: 3, name: 'دawit تadesse', email: 'dawit@example.com', tier: 'gold', points: 6200, totalSpent: 6100, orders: 42, joinDate: '2023-06-10', lastOrder: '2025-06-25' },
  { id: 4, name: 'هiwot Abebe', email: 'hiwot@example.com', tier: 'silver', points: 3400, totalSpent: 3500, orders: 28, joinDate: '2024-01-05', lastOrder: '2025-06-20' },
  { id: 5, name: 'يonas Kebede', email: 'yonas@example.com', tier: 'silver', points: 2800, totalSpent: 2900, orders: 22, joinDate: '2024-02-15', lastOrder: '2025-06-18' },
  { id: 6, name: 'سalem Worku', email: 'salem@example.com', tier: 'bronze', points: 1200, totalSpent: 1300, orders: 12, joinDate: '2024-08-01', lastOrder: '2025-06-15' },
  { id: 7, name: 'مeryem حسن', email: 'meryem@example.com', tier: 'bronze', points: 800, totalSpent: 900, orders: 8, joinDate: '2025-01-10', lastOrder: '2025-06-10' },
  { id: 8, name: 'تigist Bekele', email: 'tigist@example.com', tier: 'platinum', points: 18200, totalSpent: 15800, orders: 112, joinDate: '2022-11-20', lastOrder: '2025-06-29' },
];

const tierConfig: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode; minPoints: number }> = {
  bronze: { label: 'برونزي', color: 'text-amber-700', bg: 'bg-amber-50', icon: <Medal className="w-4 h-4" />, minPoints: 0 },
  silver: { label: 'فضي', color: 'text-gray-600', bg: 'bg-gray-50', icon: <Star className="w-4 h-4" />, minPoints: 2500 },
  gold: { label: 'ذهبي', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: <Crown className="w-4 h-4" />, minPoints: 5000 },
  platinum: { label: 'بلاتيني', color: 'text-purple-600', bg: 'bg-purple-50', icon: <Gem className="w-4 h-4" />, minPoints: 10000 },
};

export default function MembershipPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof Member>('points');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const filtered = members.filter(m =>
    m.name.includes(searchQuery) || m.email.includes(searchQuery)
  );

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortDirection === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
  });

  const handleSort = (field: keyof Member) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const tierCounts = {
    platinum: members.filter(m => m.tier === 'platinum').length,
    gold: members.filter(m => m.tier === 'gold').length,
    silver: members.filter(m => m.tier === 'silver').length,
    bronze: members.filter(m => m.tier === 'bronze').length,
  };

  const totalPoints = members.reduce((sum, m) => sum + m.points, 0);
  const totalSpent = members.reduce((sum, m) => sum + m.totalSpent, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">نظام العضوية</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة برنامج الولاء والمكافآت</p>
        </div>
      </div>

      {/* Tier Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {(['platinum', 'gold', 'silver', 'bronze'] as const).map(tier => {
          const config = tierConfig[tier];
          return (
            <div key={tier} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center ${config.color}`}>
                  {config.icon}
                </div>
                <span className="text-sm text-gray-500">{config.label}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{tierCounts[tier]}</p>
              <p className="text-xs text-gray-400 mt-1">{config.minPoints}+ نقطة</p>
            </div>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي الأعضاء</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{members.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Gift className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي النقاط</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalPoints.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">إجمالي الإنفاق</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalSpent.toLocaleString()} بير</p>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="بحث في الأعضاء..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-right font-medium">العضو</th>
                <th className="px-4 py-3 text-right font-medium cursor-pointer" onClick={() => handleSort('tier')}>الفئة</th>
                <th className="px-4 py-3 text-right font-medium cursor-pointer" onClick={() => handleSort('points')}>النقاط</th>
                <th className="px-4 py-3 text-right font-medium cursor-pointer" onClick={() => handleSort('totalSpent')}>الإنفاق</th>
                <th className="px-4 py-3 text-right font-medium cursor-pointer" onClick={() => handleSort('orders')}>الطلبات</th>
                <th className="px-4 py-3 text-right font-medium">تاريخ الانضمام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sorted.map(member => {
                const tier = tierConfig[member.tier];
                return (
                  <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{member.name}</p>
                          <p className="text-xs text-gray-500">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${tier.bg} ${tier.color}`}>
                        {tier.icon}
                        {tier.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{member.points.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-900">{member.totalSpent.toLocaleString()} بير</td>
                    <td className="px-4 py-3 text-gray-900">{member.orders}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{member.joinDate}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
