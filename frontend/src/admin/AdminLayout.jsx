import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Icon3D, AdminIcon3D } from '../components/Icon3D';

export default function AdminLayout({ children }) {
  const location = useLocation();
  const { t, locale } = useI18n();
  
  const menuItems = [
    { path: '/admin', icon: '📊', label: t('admin.dashboard') || 'لوحة التحكم' },
    { path: '/admin/products', icon: '🛍️', label: t('admin.products') || 'المنتجات' },
    { path: '/admin/orders', icon: '📦', label: t('admin.orders') || 'الطلبات' },
    { path: '/admin/users', icon: '👥', label: t('admin.users') || 'المستخدمين' },
    { path: '/admin/warehouse', icon: '🏭', label: t('admin.warehouse') || 'المستودعات' },
    { path: '/admin/delivery', icon: '🚚', label: t('admin.delivery') || 'التوصيل' },
    { path: '/admin/analytics', icon: '📈', label: t('admin.analytics') || 'التحليلات' },
    { path: '/admin/ai', icon: '🤖', label: t('admin.ai') || 'الذكاء الاصطناعي' },
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="admin-layout" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <Icon3D emoji="🛒" size="2xl" />
          <h2>SKEY STORE</h2>
        </div>
        <nav className="admin-nav">
          {menuItems.map(item => (
            <Link key={item.path} to={item.path}
              className={`admin-nav-item ${isActive(item.path) ? 'active' : ''}`}>
              <AdminIcon3D emoji={item.icon} size="md" active={isActive(item.path)} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="admin-footer">
          <Link to="/" className="back-to-site">
            <span>←</span>
            <span>{t('admin.backToSite') || 'العودة للموقع'}</span>
          </Link>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-header">
          <h1>{t('admin.title') || 'لوحة الإدارة'}</h1>
          <div className="admin-user">
            <Icon3D emoji="👤" size="md" />
            <span>{t('admin.adminUser') || 'المسؤول'}</span>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
