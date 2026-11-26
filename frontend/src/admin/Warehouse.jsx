import { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { apiGet, ApiError } from '../config/api';
import { Icon3D, StatIcon3D } from '../components/Icon3D';

const demoBannerStyle = {
  background: '#fef3c7',
  border: '1px solid #f59e0b',
  color: '#92400e',
  borderRadius: '12px',
  padding: '14px 18px',
  marginBottom: '20px',
  fontWeight: '700',
  fontSize: '15px',
};

const noticeStyle = {
  background: '#f1f5f9',
  border: '1px solid #cbd5e1',
  color: '#475569',
  borderRadius: '12px',
  padding: '12px 16px',
  marginBottom: '16px',
  fontSize: '14px',
};

const demoNotice = '⚠️ بيانات تجريبية — ليست بيانات Skey ERP حقيقية';

export default function AdminWarehouse() {
  const { t } = useI18n();
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [available, setAvailable] = useState(null);
  const [demo, setDemo] = useState(false);
  const [reason, setReason] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  useEffect(() => { fetchData(); }, []);

  // Warehouse details must come from GET /warehouses/:id using the real ID
  // returned by GET /warehouses — never a hardcoded ID.
  const openWarehouse = async (id) => {
    setSelectedId(id);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const data = await apiGet(`/warehouses/${id}`);
      setDetail(data && data.warehouse ? data.warehouse : data);
    } catch (err) {
      setDetailError(err instanceof ApiError ? err.message : 'حدث خطأ غير متوقع');
    } finally {
      setDetailLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiGet('/warehouses');
      const info = Array.isArray(list) ? { available: true, demo: false, warehouses: list } : (list || {});
      setAvailable(info.available !== false);
      setDemo(!!info.demo);
      setReason(info.reason || null);
      const listWarehouses = Array.isArray(info.warehouses) ? info.warehouses : [];
      setWarehouses(listWarehouses);

      // Per-warehouse stock (real IDs from the list response only)
      const stockResults = await Promise.all(
        listWarehouses.map(async (w) => {
          try {
            const stock = await apiGet(`/warehouses/${w.id}/stock`);
            const items = Array.isArray(stock?.items) ? stock.items : [];
            return items.map(item => ({ ...item, warehouseName: w.name }));
          } catch (err) {
            if (err instanceof ApiError && err.status === 404) return [];
            throw err;
          }
        })
      );
      setInventory(stockResults.flat());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حدث خطأ غير متوقع');
      setWarehouses([]);
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  const uniqueProducts = new Set(inventory.map(i => i.productId ?? i.sku)).size;
  const lowStock = inventory.filter(i => (i.availableQuantity ?? 0) <= (i.reorderLevel ?? 0)).length;
  const outOfStock = inventory.filter(i => (i.availableQuantity ?? 0) === 0).length;
  const totalQuantity = inventory.reduce((sum, i) => sum + (i.quantity || 0), 0);

  const tabs = [
    { value: 'overview', label: t('admin.warehouseOverview') || 'نظرة عامة' },
    { value: 'inventory', label: t('admin.inventory') || 'المخزون' },
    { value: 'warehouses', label: t('admin.warehouses') || 'المستودعات' },
  ];

  const renderBanner = () => {
    if (demo) return <div style={demoBannerStyle}>{demoNotice}</div>;
    if (available === false) {
      return (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon3D emoji="🏭" size="3xl" /></div>
          <h3>خدمة المستودعات غير متاحة</h3>
          {reason && <p>{reason}</p>}
        </div>
      );
    }
    return null;
  };

  return (
    <AdminLayout>
      <div className="admin-warehouse">
        <div className="section-header"><h1>{t('admin.warehouse') || 'المستودعات'}</h1></div>

        {renderBanner()}

        {loading && <div className="loading-screen">جاري التحميل...</div>}

        {!loading && error && <div className="error-message" style={{ marginBottom: '20px' }}>{error}</div>}

        {!loading && !error && warehouses.length > 0 && (
          <>
            <div className="warehouse-tabs">
              {tabs.map(tab => (
                <button key={tab.value} className={activeTab === tab.value ? 'active' : ''} onClick={() => setActiveTab(tab.value)}>
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="warehouse-stats">
                <div className="stats-grid">
                  <div className="stat-card">
                    <StatIcon3D emoji="📦" color="#3b82f6" />
                    <div className="stat-info">
                      <h3>{t('admin.totalProducts') || 'إجمالي المنتجات'}</h3>
                      <p className="stat-value">{uniqueProducts}</p>
                    </div>
                  </div>
                  <div className="stat-card warning">
                    <StatIcon3D emoji="⚠️" color="#f59e0b" />
                    <div className="stat-info">
                      <h3>{t('admin.lowStock') || 'مخزون منخفض'}</h3>
                      <p className="stat-value">{lowStock}</p>
                    </div>
                  </div>
                  <div className="stat-card danger">
                    <StatIcon3D emoji="❌" color="#ef4444" />
                    <div className="stat-info">
                      <h3>{t('admin.outOfStock') || 'نفذ المخزون'}</h3>
                      <p className="stat-value">{outOfStock}</p>
                    </div>
                  </div>
                  <div className="stat-card">
                    <StatIcon3D emoji="🧮" color="#22c55e" />
                    <div className="stat-info">
                      <h3>إجمالي الكمية</h3>
                      <p className="stat-value">{totalQuantity}</p>
                    </div>
                  </div>
                </div>
                {demo && (
                  <p style={{ ...noticeStyle, marginTop: '16px', marginBottom: 0 }}>
                    إحصائيات المخزون التفصيلية غير متوفرة حاليًا في واجهة البرمجة — يتم اشتقاق هذه الأرقام من بيانات المخزون المتاحة فقط.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'inventory' && (
              <div className="inventory-table-container">
                {demo && (
                  <p style={noticeStyle}>
                    وضع القراءة فقط: تعديل المخزون غير متوفر حاليًا في واجهة البرمجة (نقطة نهاية التحديث المفرد غير متوفرة).
                  </p>
                )}
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>المنتج</th>
                      <th>{t('admin.warehouses') || 'المستودع'}</th>
                      <th>{t('product.quantity') || 'الكمية'}</th>
                      <th>محجوز</th>
                      <th>{t('admin.available') || 'متاح'}</th>
                      <th>موقع التخزين</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.length > 0 ? inventory.map(item => (
                      <tr key={item.id ?? `${item.sku}-${item.warehouseId}`}>
                        <td>{item.productName || item.sku || '-'}</td>
                        <td>{item.warehouseName || '-'}</td>
                        <td>{item.quantity ?? 0}</td>
                        <td>{item.reservedQuantity ?? 0}</td>
                        <td className={(item.availableQuantity ?? 0) <= (item.reorderLevel ?? 0) ? 'low-stock' : ''}>{item.availableQuantity ?? 0}</td>
                        <td>{item.location || '-'}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="6">
                          <div className="empty-state">
                            <div className="empty-state-icon">
                              <Icon3D emoji="📦" size="3xl" />
                            </div>
                            <h3>لا يوجد مخزون</h3>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'warehouses' && (
              <div className="warehouses-grid">
                {selectedId && (
                  <div style={{ gridColumn: '1 / -1', marginBottom: '8px', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff' }}>
                    <button
                      onClick={() => { setSelectedId(null); setDetail(null); setDetailError(null); }}
                      style={{ marginBottom: '12px', background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: '700' }}
                    >
                      → رجوع إلى القائمة
                    </button>
                    {detailLoading && <div className="loading-screen">جاري التحميل...</div>}
                    {!detailLoading && detailError && <div className="error-message">{detailError}</div>}
                    {!detailLoading && !detailError && detail && (
                      <div>
                        <h3 style={{ marginBottom: '8px' }}>{detail.name}</h3>
                        <p style={{ margin: '4px 0', color: '#64748b' }}>الكود: {detail.code}</p>
                        {detail.location && <p style={{ margin: '4px 0', color: '#64748b' }}>الموقع: {detail.location}</p>}
                        <span className={`status-badge ${detail.isActive ? 'active' : 'inactive'}`}>
                          {detail.isActive ? (t('admin.active') || 'نشط') : (t('common.cancel') || 'غير نشط')}
                        </span>
                        <h4 style={{ margin: '16px 0 8px' }}>مخزون المستودع (GET /warehouses/:id/stock)</h4>
                        {inventory.filter(i => i.warehouseId === detail.id).length === 0 ? (
                          <p style={{ color: '#64748b' }}>لا توجد عناصر مخزون لهذا المستودع</p>
                        ) : (
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>المنتج</th>
                                <th>{t('admin.sku') || 'الكود'}</th>
                                <th>الكمية</th>
                                <th>المتاح</th>
                              </tr>
                            </thead>
                            <tbody>
                              {inventory.filter(i => i.warehouseId === detail.id).map(item => (
                                <tr key={item.id}>
                                  <td>{item.productName}</td>
                                  <td>{item.sku}</td>
                                  <td>{item.quantity}</td>
                                  <td>{item.availableQuantity}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {warehouses.length > 0 ? warehouses.map(warehouse => (
                  <div
                    key={warehouse.id}
                    className="warehouse-card"
                    onClick={() => openWarehouse(warehouse.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <h3>{warehouse.name}</h3>
                    <p className="warehouse-code">{warehouse.code}</p>
                    <p>{warehouse.location || '-'}</p>
                    <span className={`status-badge ${warehouse.isActive ? 'active' : 'inactive'}`}>
                      {warehouse.isActive ? (t('admin.active') || 'نشط') : (t('common.cancel') || 'غير نشط')}
                    </span>
                  </div>
                )) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <Icon3D emoji="🏭" size="3xl" />
                    </div>
                    <h3>لا توجد مستودعات</h3>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
