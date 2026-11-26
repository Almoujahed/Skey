import { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { formatPrice } from '../utils/currency';
import { Icon3D } from '../components/Icon3D';
import { apiGet, apiPatch } from '../config/api';

const DEFAULT_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function AdminOrders() {
  const { t } = useI18n();
  const [orders, setOrders] = useState([]);
  const [statuses, setStatuses] = useState(DEFAULT_STATUSES);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => { fetchOrders(); fetchStatuses(); }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet('/admin/orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'حدث خطأ أثناء تحميل الطلبات');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatuses = async () => {
    try {
      const data = await apiGet('/orders/statuses');
      if (Array.isArray(data) && data.length > 0) setStatuses(data);
    } catch (err) {
      // Keep the default documented statuses when the endpoint fails.
      setStatuses(DEFAULT_STATUSES);
    }
  };

  const updateStatus = async (id, status) => {
    setUpdateError(null);
    try {
      await apiPatch(`/admin/orders/${id}/status`, { status });
      fetchOrders();
    } catch (err) {
      setUpdateError(err?.message || 'تعذر تحديث حالة الطلب');
    }
  };

  const safeOrders = Array.isArray(orders) ? orders : [];
  const filteredOrders = filter === 'all' ? safeOrders : safeOrders.filter(o => o.status === filter);

  const statusMeta = {
    pending: { label: t('order.pending') || 'قيد الانتظار', color: 'orange' },
    confirmed: { label: t('admin.confirmed') || 'مؤكد', color: 'blue' },
    processing: { label: t('order.processing') || 'قيد التحضير', color: 'purple' },
    shipped: { label: t('order.shipped') || 'تم الشحن', color: 'indigo' },
    delivered: { label: t('order.delivered') || 'تم التوصيل', color: 'green' },
    cancelled: { label: t('order.cancelled') || 'ملغي', color: 'red' },
    returned: { label: 'مرتجع', color: 'gray' },
  };

  const statusOptions = statuses.map(s => ({
    value: s,
    label: statusMeta[s]?.label || s,
    color: statusMeta[s]?.color || 'gray',
  }));

  const getStatusLabel = (status) => statusOptions.find(s => s.value === status)?.label || status;
  const getStatusColor = (status) => statusOptions.find(s => s.value === status)?.color || 'gray';

  return (
    <AdminLayout>
      <div className="admin-orders">
        <div className="section-header">
          <h1>{t('admin.orders') || 'الطلبات'}</h1>
        </div>

        {updateError && (
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <p>{updateError}</p>
          </div>
        )}

        <div className="filter-tabs">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            {t('admin.all') || 'الكل'} ({safeOrders.length})
          </button>
          {statusOptions.map(status => (
            <button key={status.value} className={filter === status.value ? 'active' : ''} onClick={() => setFilter(status.value)}>
              {status.label} ({safeOrders.filter(o => o.status === status.value).length})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="empty-state-icon">⏳</div>
            <h3>جاري تحميل الطلبات...</h3>
          </div>
        ) : error ? (
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <h3>تعذر تحميل الطلبات</h3>
            <p>{error}</p>
          </div>
        ) : (
          <div className="orders-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.orderNumber') || 'رقم الطلب'}</th>
                  <th>{t('admin.customer') || 'العميل'}</th>
                  <th>{t('admin.items') || 'المنتجات'}</th>
                  <th>{t('admin.total') || 'الإجمالي'}</th>
                  <th>{t('order.status') || 'الحالة'}</th>
                  <th>{t('admin.date') || 'التاريخ'}</th>
                  <th>{t('admin.actions') || 'الإجراءات'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td>#{order.orderNumber}</td>
                    <td>{order.user?.firstName} {order.user?.lastName}</td>
                    <td>{order.items?.length || 0} {t('admin.items') || 'منتج'}</td>
                    <td>{formatPrice(order.total ?? order.totalAmount ?? 0)}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </td>
                    <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-ET') : '-'}</td>
                    <td>
                      <select value={order.status || 'pending'} onChange={(e) => updateStatus(order.id, e.target.value)} className="status-select">
                        {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7">
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <Icon3D emoji="📦" size="3xl" />
                        </div>
                        <h3>لا توجد طلبات</h3>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
