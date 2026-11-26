import { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { apiGet, ApiError } from '../config/api';
import { Icon3D } from '../components/Icon3D';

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

const demoNotice = '⚠️ بيانات تجريبية — ليست بيانات Skey ERP حقيقية';

export default function AdminDelivery() {
  const { t } = useI18n();
  const [companies, setCompanies] = useState([]);
  const [available, setAvailable] = useState(null);
  const [demo, setDemo] = useState(false);
  const [reason, setReason] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [activeTab, setActiveTab] = useState('companies');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet('/shipping/companies');
      const info = Array.isArray(data) ? { available: true, demo: false, companies: data } : (data || {});
      setAvailable(info.available !== false);
      setDemo(!!info.demo);
      setReason(info.reason || null);
      setCompanies(Array.isArray(info.companies) ? info.companies : []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حدث خطأ غير متوقع');
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const openDetail = async (id) => {
    setSelectedId(id);
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);
    try {
      const data = await apiGet(`/shipping/companies/${id}`);
      setDetail(data?.company || data || null);
    } catch (err) {
      setDetailError(err instanceof ApiError ? err.message : 'حدث خطأ غير متوقع');
    } finally {
      setDetailLoading(false);
    }
  };

  const tabs = [
    { value: 'companies', label: 'شركات الشحن' },
    { value: 'drivers', label: t('admin.drivers') || 'السائقين' },
  ];

  const renderBanner = () => {
    if (demo) return <div style={demoBannerStyle}>{demoNotice}</div>;
    if (available === false) {
      return (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon3D emoji="🚚" size="3xl" /></div>
          <h3>خدمة شركات الشحن غير متاحة</h3>
          {reason && <p>{reason}</p>}
        </div>
      );
    }
    return null;
  };

  return (
    <AdminLayout>
      <div className="admin-delivery">
        <div className="section-header"><h1>{t('admin.delivery') || 'التوصيل'}</h1></div>

        {renderBanner()}

        {loading && <div className="loading-screen">جاري التحميل...</div>}

        {!loading && error && <div className="error-message" style={{ marginBottom: '20px' }}>{error}</div>}

        {!loading && !error && companies.length > 0 && (
          <>
            <div className="delivery-tabs">
              {tabs.map(tab => (
                <button key={tab.value} className={activeTab === tab.value ? 'active' : ''} onClick={() => setActiveTab(tab.value)}>
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'companies' && (
              <div className="drivers-table-container">
                {selectedId && (
                  <div style={{ marginBottom: '20px', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff' }}>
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
                        <h3 style={{ marginBottom: '8px' }}>{detail.nameAr || detail.name}</h3>
                        <p style={{ margin: '4px 0', color: '#64748b' }}>الكود: {detail.code}</p>
                        {detail.name && detail.nameAr && detail.name !== detail.nameAr && (
                          <p style={{ margin: '4px 0', color: '#64748b' }}>{detail.name}</p>
                        )}
                        {detail.phone && <p style={{ margin: '4px 0', color: '#64748b' }}>الهاتف: {detail.phone}</p>}
                        <span className={`status-badge ${detail.isActive ? 'active' : 'inactive'}`}>
                          {detail.isActive ? (t('admin.active') || 'نشط') : (t('common.cancel') || 'غير نشط')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>الشركة</th>
                      <th>{t('admin.sku') || 'الكود'}</th>
                      <th>الهاتف</th>
                      <th>{t('order.status') || 'الحالة'}</th>
                      <th>{t('admin.actions') || 'الإجراءات'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.length > 0 ? companies.map(company => (
                      <tr key={company.id}>
                        <td>{company.nameAr || company.name}</td>
                        <td>{company.code}</td>
                        <td>{company.phone || '-'}</td>
                        <td>
                          <span className={`status-badge ${company.isActive ? 'active' : 'inactive'}`}>
                            {company.isActive ? (t('admin.active') || 'نشط') : (t('common.cancel') || 'غير نشط')}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => openDetail(company.id)}
                            style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: '700' }}
                          >
                            عرض التفاصيل
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="5">
                          <div className="empty-state">
                            <div className="empty-state-icon">
                              <Icon3D emoji="🚚" size="3xl" />
                            </div>
                            <h3>لا توجد شركات شحن</h3>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'drivers' && (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Icon3D emoji="🚚" size="3xl" />
                </div>
                <h3>قائمة السائقين غير متوفرة حاليًا</h3>
                <p>واجهة البرمجة الحالية لا توفر نقاط نهاية السائقين وإحصائيات التوصيل.</p>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
