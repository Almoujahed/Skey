import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { formatPrice } from '../utils/currency';
import { Icon3D, StatIcon3D } from '../components/Icon3D';
import { apiGet } from '../config/api';

export default function Dashboard() {
  const { t } = useI18n();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet('/admin/dashboard/stats');
      setStats(data || null);
    } catch (err) {
      setError(err?.message || 'حدث خطأ أثناء تحميل البيانات');
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const recentOrders = Array.isArray(stats?.recentOrders) ? stats.recentOrders : [];

  const statCards = [
    {
      key: 'orders',
      icon: '📦',
      color: '#f59e0b',
      label: t('admin.stats.orders') || 'الطلبات',
      value: stats?.totalOrders ?? 0,
      change: `${stats?.pendingOrders ?? 0} قيد الانتظار`,
    },
    {
      key: 'users',
      icon: '👥',
      color: '#3b82f6',
      label: t('admin.stats.users') || 'المستخدمين',
      value: stats?.totalCustomers ?? 0,
      change: `${stats?.totalCategories ?? 0} فئة`,
    },
    {
      key: 'products',
      icon: '🛍️',
      color: '#a855f7',
      label: t('admin.stats.products') || 'المنتجات',
      value: stats?.totalProducts ?? 0,
      change: 'نشط',
    },
    {
      key: 'revenue',
      icon: '💰',
      color: '#22c55e',
      label: t('admin.stats.revenue') || 'الإيرادات',
      value: `بر ${formatPrice(stats?.totalRevenue || 0)}`,
      change: `${stats?.deliveredOrders ?? 0} تم التوصيل`,
    },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="admin-dashboard">
          <div className="empty-state">
            <div className="empty-state-icon">⏳</div>
            <h3>جاري تحميل البيانات...</h3>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="admin-dashboard">
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <h3>تعذر تحميل بيانات لوحة التحكم</h3>
            <p>{error}</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        {/* Stats Grid - Exact from reference */}
        <div className="stats-grid">
          {statCards.map(stat => (
            <div key={stat.key} className={`stat-card ${stat.key}`}>
              <StatIcon3D emoji={stat.icon} color={stat.color} />
              <div className="stat-info">
                <h3>{stat.label}</h3>
                <p className="stat-value">{stat.value}</p>
                <p className="stat-change">{stat.change}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Dashboard Sections */}
        <div className="dashboard-sections">
          <div className="section sales-chart">
            <h2>{t('admin.weekSales') || 'مبيعات الأسبوع'}</h2>
            <div className="chart-placeholder">
              <div className="empty-state">
                <div className="empty-state-icon">📊</div>
                <h3>هذه الميزة غير متوفرة حاليًا</h3>
                <p>واجهة برمجة مخطط المبيعات غير متوفرة في النظام الحالي</p>
              </div>
            </div>
          </div>

          <div className="section recent-activity">
            <h2>{t('admin.recentActivity') || 'النشاط الأخير'}</h2>
            <div className="activity-list">
              {recentOrders.length > 0 ? recentOrders.map(order => (
                <div key={order.id} className="activity-item">
                  <Icon3D emoji="📦" size="md" />
                  <div>
                    <p>{t('order.orderNumber') || 'طلب'} #{order.orderNumber}</p>
                    <span>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-ET') : '-'}</span>
                  </div>
                  <span className="activity-amount">{formatPrice(order.total || order.totalAmount || 0)}</span>
                </div>
              )) : (
                <div className="empty-state">
                  <div className="empty-state-icon">📋</div>
                  <h3>لا توجد أنشطة</h3>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>{t('admin.quickActions') || 'إجراءات سريعة'}</h2>
          <div className="actions-grid">
            <Link to="/admin/analytics" className="action-card">
              <Icon3D emoji="📊" size="xl" />
              <span>{t('admin.reports') || 'التقارير'}</span>
            </Link>
            <Link to="/admin/users" className="action-card">
              <Icon3D emoji="👥" size="xl" />
              <span>{t('admin.manageUsers') || 'إدارة المستخدمين'}</span>
            </Link>
            <Link to="/admin/orders" className="action-card">
              <Icon3D emoji="📋" size="xl" />
              <span>{t('admin.manageOrders') || 'إدارة الطلبات'}</span>
            </Link>
            <Link to="/admin/products" className="action-card">
              <Icon3D emoji="➕" size="xl" />
              <span>{t('admin.addProduct') || 'إضافة منتج'}</span>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
