import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Icon3D, AdminIcon3D } from '../components/Icon3D';

const NAV_GROUPS = [
  {
    key: 'overview',
    icon: '🏠',
    title: { ar: 'الرئيسية', en: 'Overview' },
    items: [
      { path: '/admin', exact: true, icon: '📊', label: { ar: 'لوحة المعلومات', en: 'Dashboard' } },
      { path: '/admin/analytics', icon: '📈', label: { ar: 'التقارير والتحليلات', en: 'Analytics & Reports' } },
    ],
  },
  {
    key: 'sales',
    icon: '🛒',
    title: { ar: 'المبيعات', en: 'Sales' },
    items: [
      { path: '/admin/orders', icon: '📦', label: { ar: 'إدارة الطلبات وحالاتها', en: 'Orders & Status' } },
    ],
  },
  {
    key: 'catalog',
    icon: '🏭',
    title: { ar: 'الكتالوج والمخزون', en: 'Catalog & Inventory' },
    items: [
      { path: '/admin/products', icon: '🛍️', label: { ar: 'المنتجات والأسعار', en: 'Products & Pricing' } },
      { path: '/admin/warehouse', icon: '🏭', label: { ar: 'المستودعات والمخزون', en: 'Warehouses & Stock' } },
    ],
  },
  {
    key: 'people',
    icon: '👥',
    title: { ar: 'العملاء والتوصيل', en: 'Customers & Delivery' },
    items: [
      { path: '/admin/users', icon: '👥', label: { ar: 'المستخدمون والعملاء', en: 'Users & Customers' } },
      { path: '/admin/delivery', icon: '🚚', label: { ar: 'التوصيل والسائقون', en: 'Delivery & Drivers' } },
    ],
  },
  {
    key: 'tools',
    icon: '🤖',
    title: { ar: 'الأدوات', en: 'Tools' },
    items: [
      { path: '/admin/ai', icon: '🤖', label: { ar: 'الذكاء الاصطناعي', en: 'AI Assistant' } },
    ],
  },
];

const readCollapsed = () => {
  try {
    return localStorage.getItem('admin_sidebar_collapsed') === 'true';
  } catch {
    return false;
  }
};

export default function AdminLayout({ children }) {
  const location = useLocation();
  const { t, locale } = useI18n();
  const lang = locale === 'ar' ? 'ar' : 'en';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [closedGroups, setClosedGroups] = useState({});

  const isItemActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
  };

  const activeInfo = useMemo(() => {
    for (const group of NAV_GROUPS) {
      const item = group.items.find(isItemActive);
      if (item) return { group, item };
    }
    return { group: NAV_GROUPS[0], item: NAV_GROUPS[0].items[0] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    try {
      localStorage.setItem('admin_sidebar_collapsed', String(collapsed));
    } catch { /* storage unavailable */ }
  }, [collapsed]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  const toggleGroup = (key) => {
    setClosedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isGroupOpen = (group) => {
    if (group.items.some(isItemActive)) return true;
    return !closedGroups[group.key];
  };

  const isRtl = lang === 'ar';
  const collapseIcon = isRtl ? (collapsed ? '‹' : '›') : (collapsed ? '›' : '‹');

  return (
    <div className={`admin-layout ${collapsed ? 'is-collapsed' : ''}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <div
        className={`admin-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label={t('admin.title') || 'لوحة الإدارة'}
      >
        <div className="admin-logo">
          <Icon3D emoji="🛒" size="2xl" />
          <h2>SKEY STORE</h2>
          <button
            type="button"
            className="admin-collapse-toggle"
            aria-label={collapsed ? (isRtl ? 'توسيع القائمة' : 'Expand sidebar') : (isRtl ? 'طي القائمة' : 'Collapse sidebar')}
            title={collapsed ? (isRtl ? 'توسيع القائمة' : 'Expand sidebar') : (isRtl ? 'طي القائمة' : 'Collapse sidebar')}
            onClick={() => setCollapsed(prev => !prev)}
          >
            {collapseIcon}
          </button>
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label={isRtl ? 'إغلاق القائمة' : 'Close menu'}
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="admin-nav" aria-label={isRtl ? 'أقسام لوحة الإدارة' : 'Admin sections'}>
          {NAV_GROUPS.map(group => {
            const open = isGroupOpen(group);
            return (
              <div key={group.key} className={`admin-nav-group ${open ? 'open' : ''}`}>
                <button
                  type="button"
                  className="admin-nav-group-toggle"
                  aria-expanded={open}
                  onClick={() => toggleGroup(group.key)}
                >
                  <span className="admin-nav-group-title">{group.title[lang]}</span>
                  <span className="admin-nav-group-chevron" aria-hidden="true">{open ? '▾' : '▸'}</span>
                </button>
                {open && (
                  <div className="admin-nav-group-items">
                    {group.items.map(item => {
                      const active = isItemActive(item);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          title={collapsed ? item.label[lang] : undefined}
                          aria-current={active ? 'page' : undefined}
                          aria-label={item.label[lang]}
                          className={`admin-nav-item ${active ? 'active' : ''}`}
                        >
                          <AdminIcon3D emoji={item.icon} size="md" active={active} />
                          <span className="admin-nav-label">{item.label[lang]}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="admin-footer">
          <Link to="/" className="back-to-site" title={isRtl ? 'العودة للموقع' : 'Back to store'}>
            <span aria-hidden="true">←</span>
            <span>{t('admin.backToSite') || 'العودة للموقع'}</span>
          </Link>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-start">
            <button
              type="button"
              className="admin-menu-toggle"
              aria-label={isRtl ? 'فتح القائمة' : 'Open menu'}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <div className="admin-header-titles">
              <span className="admin-breadcrumb">{activeInfo.group.title[lang]}</span>
              <h1>{activeInfo.item.label[lang]}</h1>
            </div>
          </div>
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
