import { useState, useEffect, useCallback } from 'react';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { formatPrice } from '../utils/currency';
import { Icon3D } from '../components/Icon3D';
import { apiGet, apiPatch } from '../config/api';

const DEFAULT_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
const ALLOWED_NEXT_STATUSES = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

export default function AdminOrders() {
  const { t } = useI18n();
  const [orders, setOrders] = useState([]);
  const [statuses, setStatuses] = useState(DEFAULT_STATUSES);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updateError, setUpdateError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const statusMeta = {
    pending: { label: t('order.pending') || 'طلب جديد', color: 'orange' },
    confirmed: { label: t('admin.confirmed') || 'تم التأكيد', color: 'blue' },
    processing: { label: t('order.processing') || 'قيد التجهيز', color: 'purple' },
    shipped: { label: t('order.shipped') || 'خرج للتوصيل', color: 'indigo' },
    delivered: { label: t('order.delivered') || 'تم التسليم', color: 'green' },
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
      setStatuses(DEFAULT_STATUSES);
    }
  };

  const fetchDetails = useCallback(async (id) => {
    setDetailsLoading(true);
    setDetailsError(null);
    try {
      const data = await apiGet(`/admin/orders/${id}`);
      setSelectedOrder(data);
      const allowed = Array.isArray(data?.allowedNextStatuses)
        ? data.allowedNextStatuses
        : (ALLOWED_NEXT_STATUSES[data?.status] || []);
      setNextStatus(allowed[0] || '');
      setStatusNote('');
    } catch (err) {
      setDetailsError(err?.message || 'تعذر تحميل تفاصيل الطلب');
    } finally {
      setDetailsLoading(false);
    }
  }, []);

  const openDetails = (id) => {
    setSelectedOrder(null);
    fetchDetails(id);
  };

  const closeDetails = useCallback(() => {
    if (updatingId) return;
    setSelectedOrder(null);
    setDetailsError(null);
  }, [updatingId]);

  useEffect(() => { fetchOrders(); fetchStatuses(); }, []);

  useEffect(() => {
    if (!selectedOrder && !detailsLoading) return undefined;
    const onKeyDown = (e) => { if (e.key === 'Escape') closeDetails(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOrder, detailsLoading, closeDetails]);

  const updateStatus = async (id, status, notes) => {
    const list = Array.isArray(orders) ? orders : [];
    const previousStatus = list.find(o => o.id === id)?.status ?? selectedOrder?.status;
    if (!previousStatus || previousStatus === status || updatingId) return;

    setUpdatingId(id);
    setUpdateError(null);
    setUpdateSuccess(null);
    try {
      await apiPatch(`/admin/orders/${id}/status`, notes ? { status, notes } : { status });
      setOrders(prev => (Array.isArray(prev) ? prev : []).map(o => (o.id === id ? { ...o, status } : o)));
      setUpdateSuccess(`تم تحديث حالة الطلب #${list.find(o => o.id === id)?.orderNumber || selectedOrder?.orderNumber || ''} إلى "${getStatusLabel(status)}"`);
      setTimeout(() => setUpdateSuccess(null), 4000);
      if (selectedOrder?.id === id) await fetchDetails(id);
    } catch (err) {
      setOrders(prev => (Array.isArray(prev) ? prev : []).map(o => (o.id === id ? { ...o, status: previousStatus } : o)));
      setUpdateError(err?.message || 'تعذر تحديث حالة الطلب');
    } finally {
      setUpdatingId(null);
    }
  };

  const safeOrders = Array.isArray(orders) ? orders : [];
  const filteredOrders = filter === 'all' ? safeOrders : safeOrders.filter(o => o.status === filter);
  const modalAllowed = selectedOrder
    ? (Array.isArray(selectedOrder.allowedNextStatuses) ? selectedOrder.allowedNextStatuses : (ALLOWED_NEXT_STATUSES[selectedOrder.status] || []))
    : [];

  return (
    <AdminLayout>
      <div className="admin-orders">
        <div className="section-header">
          <h1>{t('admin.orders') || 'الطلبات'}</h1>
        </div>

        {updateError && (
          <div role="alert" style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span>⚠️ {updateError}</span>
            <button type="button" onClick={() => setUpdateError(null)} aria-label="إغلاق" style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1.1rem' }}>×</button>
          </div>
        )}

        {updateSuccess && (
          <div role="status" style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid #22c55e', color: '#86efac', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px' }}>
            ✅ {updateSuccess}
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
                {filteredOrders.length > 0 ? filteredOrders.map(order => {
                  const allowed = ALLOWED_NEXT_STATUSES[order.status] || [];
                  return (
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button type="button" className="order-details-btn" onClick={() => openDetails(order.id)}>
                            تفاصيل
                          </button>
                          <select
                            value={order.status || 'pending'}
                            disabled={updatingId === order.id || allowed.length === 0}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className="status-select"
                            aria-label={`تغيير حالة الطلب ${order.orderNumber}`}
                          >
                            <option value={order.status}>{getStatusLabel(order.status)}</option>
                            {allowed.map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
                          </select>
                          {updatingId === order.id && <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>جارٍ الحفظ…</span>}
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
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

      {(selectedOrder || detailsLoading || detailsError) && (
        <div className="order-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeDetails(); }}>
          <div className="order-modal" role="dialog" aria-modal="true" aria-label="تفاصيل الطلب">
            <div className="order-modal-header">
              <h2>تفاصيل الطلب {selectedOrder ? `#${selectedOrder.orderNumber}` : ''}</h2>
              <button type="button" className="order-modal-close" onClick={closeDetails} aria-label="إغلاق">×</button>
            </div>

            {detailsLoading && <div className="empty-state"><div className="empty-state-icon">⏳</div><p>جاري تحميل التفاصيل…</p></div>}
            {detailsError && <div role="alert" className="order-modal-error">⚠️ {detailsError}</div>}

            {selectedOrder && !detailsLoading && (
              <div className="order-modal-body">
                <div className="order-details-grid">
                  <div><span className="order-field-label">الحالة الحالية</span><span className={`status-badge ${getStatusColor(selectedOrder.status)}`}>{getStatusLabel(selectedOrder.status)}</span></div>
                  <div><span className="order-field-label">طريقة الدفع</span><span>{selectedOrder.paymentMethod || '-'} ({selectedOrder.paymentStatus || 'pending'})</span></div>
                  <div><span className="order-field-label">العميل</span><span>{selectedOrder.user?.firstName} {selectedOrder.user?.lastName} — {selectedOrder.user?.phone || selectedOrder.user?.email || '-'}</span></div>
                  <div><span className="order-field-label">عنوان التوصيل</span><span>{[selectedOrder.address?.city, selectedOrder.address?.streetAddress].filter(Boolean).join('، ') || '-'}</span></div>
                </div>

                <h3 className="order-section-title">المنتجات</h3>
                <ul className="order-items-list">
                  {(selectedOrder.items || []).map(item => (
                    <li key={item.id}>
                      <span>{item.name} × {item.quantity}</span>
                      <span>{formatPrice(item.total ?? Number(item.price || 0) * Number(item.quantity || 0))}</span>
                    </li>
                  ))}
                </ul>
                <div className="order-totals">
                  <span>المجموع الفرعي: {formatPrice(selectedOrder.subtotal ?? 0)}</span>
                  <span>التوصيل: {formatPrice(selectedOrder.deliveryFee ?? 0)}</span>
                  <strong>الإجمالي: {formatPrice(selectedOrder.total ?? 0)}</strong>
                </div>

                <h3 className="order-section-title">تغيير الحالة</h3>
                {modalAllowed.length > 0 ? (
                  <div className="order-status-form">
                    <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} disabled={updatingId === selectedOrder.id} aria-label="الحالة التالية المسموحة">
                      {modalAllowed.map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
                    </select>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="ملاحظة اختيارية (سبب التغيير)"
                      maxLength={200}
                      disabled={updatingId === selectedOrder.id}
                    />
                    <button
                      type="button"
                      className="order-save-status-btn"
                      disabled={!nextStatus || updatingId === selectedOrder.id}
                      onClick={() => updateStatus(selectedOrder.id, nextStatus, statusNote.trim() || undefined)}
                    >
                      {updatingId === selectedOrder.id ? 'جارٍ الحفظ…' : 'حفظ الحالة'}
                    </button>
                  </div>
                ) : (
                  <p className="order-terminal-note">هذه الحالة نهائية ولا تسمح بانتقالات أخرى.</p>
                )}

                <h3 className="order-section-title">السجل الزمني للحالات</h3>
                <ol className="order-timeline">
                  {(selectedOrder.statusHistory || []).map(entry => (
                    <li key={entry.id} className="order-timeline-item">
                      <span className={`status-badge ${getStatusColor(entry.status)}`}>
                        {entry.fromStatus ? `${getStatusLabel(entry.fromStatus)} ← ` : ''}{getStatusLabel(entry.status)}
                      </span>
                      <div className="order-timeline-meta">
                        <span>{entry.createdAt ? new Date(entry.createdAt).toLocaleString('ar-ET') : '-'}</span>
                        <span>{entry.actor ? `بواسطة: ${[entry.actor.firstName, entry.actor.lastName].filter(Boolean).join(' ') || entry.actor.email}` : 'بواسطة: النظام'}</span>
                      </div>
                      {entry.notes && <p className="order-timeline-notes">{entry.notes}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
