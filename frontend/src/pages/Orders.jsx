import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiGet, apiPatch } from '../config/api';

const ACTIVE_STATUSES = ['pending', 'confirmed', 'processing', 'shipped'];
const CANCELLED_STATUSES = ['cancelled', 'returned'];
const CANCELLABLE_STATUSES = ['pending', 'confirmed', 'processing'];

export default function Orders({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiGet('/orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'تعذر تحميل الطلبات. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId) => {
    setCancellingId(orderId);
    setError('');
    try {
      await apiPatch(`/orders/${orderId}/cancel`, {});
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
    } catch (err) {
      setError(err.message || 'تعذر إلغاء الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      confirmed: 'blue',
      processing: 'purple',
      shipped: 'cyan',
      delivered: 'green',
      cancelled: 'red',
      returned: 'gray',
    };
    return colors[status] || 'gray';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'قيد الانتظار',
      confirmed: 'تم التأكيد',
      processing: 'قيد المعالجة',
      shipped: 'في الطريق',
      delivered: 'تم التوصيل',
      cancelled: 'ملغي',
      returned: 'مرتجع',
    };
    return texts[status] || status;
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '📋',
      confirmed: '✅',
      processing: '⚙️',
      shipped: '🚚',
      delivered: '🎉',
      cancelled: '❌',
      returned: '↩️',
    };
    return icons[status] || '📦';
  };

  const filteredOrders = filter === 'all'
    ? orders
    : filter === 'active'
      ? orders.filter(o => ACTIVE_STATUSES.includes(o.status))
      : filter === 'cancelled'
        ? orders.filter(o => CANCELLED_STATUSES.includes(o.status))
        : orders.filter(o => o.status === filter);

  const activeOrders = orders.filter(o => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const cancelledOrders = orders.filter(o => CANCELLED_STATUSES.includes(o.status));

  if (loading) return <div className="loading-screen">جاري التحميل...</div>;

  return (
    <div className="orders-page">
      <div className="orders-header">
        <Link to="/" className="back-btn">← العودة للرئيسية</Link>
        <h1>طلباتي</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Order Stats */}
      <div className="orders-stats">
        <div className="stat-card active">
          <span className="stat-icon">🚚</span>
          <span className="stat-value">{activeOrders.length}</span>
          <span className="stat-label">قيد التنفيذ</span>
        </div>
        <div className="stat-card completed">
          <span className="stat-icon">✅</span>
          <span className="stat-value">{completedOrders.length}</span>
          <span className="stat-label">تم التوصيل</span>
        </div>
        <div className="stat-card cancelled">
          <span className="stat-icon">❌</span>
          <span className="stat-value">{cancelledOrders.length}</span>
          <span className="stat-label">ملغية</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="orders-filter">
        {[
          { key: 'all', label: 'الكل' },
          { key: 'active', label: 'قيد التنفيذ' },
          { key: 'delivered', label: 'تم التوصيل' },
          { key: 'cancelled', label: 'ملغية' },
        ].map(f => (
          <button
            key={f.key}
            className={`filter-btn ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="orders-empty">
          <span className="empty-icon">📦</span>
          <h2>لا توجد طلبات</h2>
          <p>لم تقم بأي طلبات بعد</p>
          <Link to="/" className="continue-shopping-btn">ابدأ التسوق</Link>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-header-left">
                  <span className="order-number">#{order.orderNumber}</span>
                  <span className={`order-status ${getStatusColor(order.status)}`}>
                    <span className="status-icon">{getStatusIcon(order.status)}</span>
                    {getStatusText(order.status)}
                  </span>
                </div>
                <span className="order-date">
                  {new Date(order.createdAt).toLocaleDateString('ar-SA', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>

              {/* Progress bar for active orders */}
              {ACTIVE_STATUSES.includes(order.status) && (
                <div className="order-progress-bar">
                  <div className="order-progress-fill" style={{ width: `${getOrderProgress(order.status)}%` }}></div>
                </div>
              )}

              <div className="order-items">
                {order.items?.slice(0, 3).map(item => (
                  <div key={item.id} className="order-item">
                    <span className="item-emoji">{item.productImageUrl || '📦'}</span>
                    <span className="item-name">{item.productNameAr || item.productName || 'منتج'}</span>
                    <span className="item-qty">x{item.quantity}</span>
                  </div>
                ))}
                {order.items?.length > 3 && (
                  <span className="more-items">+{order.items.length - 3} منتجات أخرى</span>
                )}
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <span className="total-label">الإجمالي:</span>
                  <span className="total-value">{Number(order.total || 0).toFixed(2)} ر.س</span>
                </div>
                <div className="order-actions">
                  {order.status === 'shipped' && (
                    <Link to={`/track/${order.id}`} className="track-btn pulse">
                      <span className="pulse-dot"></span>
                      تتبع مباشر
                    </Link>
                  )}
                  {['pending', 'confirmed', 'processing'].includes(order.status) && (
                    <Link to={`/track/${order.id}`} className="track-btn">
                      تتبع الطلب
                    </Link>
                  )}
                  {CANCELLABLE_STATUSES.includes(order.status) && (
                    <button
                      className="track-btn cancel-btn"
                      disabled={cancellingId === order.id}
                      onClick={() => handleCancel(order.id)}
                    >
                      {cancellingId === order.id ? 'جاري الإلغاء...' : 'إلغاء الطلب'}
                    </button>
                  )}
                  {order.status === 'delivered' && (
                    <span className="delivered-badge">✅ تم التوصيل</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getOrderProgress(status) {
  const progressMap = {
    pending: 10,
    confirmed: 25,
    processing: 40,
    shipped: 70,
    delivered: 100,
  };
  return progressMap[status] || 0;
}
