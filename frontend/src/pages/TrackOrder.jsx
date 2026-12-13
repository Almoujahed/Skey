import { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGet } from '../config/api';

const STATUS_STEPS = [
  { key: 'pending', label: 'قيد الانتظار', icon: '📋', description: 'تم استلام طلبك' },
  { key: 'confirmed', label: 'تم التأكيد', icon: '✅', description: 'تم تأكيد طلبك من المتجر' },
  { key: 'processing', label: 'قيد المعالجة', icon: '⚙️', description: 'يتم تجهيز المنتجات' },
  { key: 'shipped', label: 'في الطريق', icon: '🚚', description: 'الطلب في الطريق إليك' },
  { key: 'delivered', label: 'تم التوصيل', icon: '🎉', description: 'تم توصيل طلبك بنجاح' },
];

const STATUS_INFO = {
  pending: { label: 'قيد الانتظار', icon: '📋' },
  confirmed: { label: 'تم التأكيد', icon: '✅' },
  processing: { label: 'قيد المعالجة', icon: '⚙️' },
  shipped: { label: 'في الطريق', icon: '🚚' },
  delivered: { label: 'تم التوصيل', icon: '🎉' },
  cancelled: { label: 'ملغي', icon: '❌' },
  returned: { label: 'مرتجع', icon: '↩️' },
};

function formatTimeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'الآن';
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  return `منذ ${diffDays} يوم`;
}

export default function TrackOrder() {
  const { orderId } = useParams();
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasDataRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;

    const fetchTrackingData = async () => {
      if (inFlight) return; // never overlap slow polls
      inFlight = true;
      try {
        const data = await apiGet(`/orders/${orderId}/tracking`);
        if (!cancelled) {
          hasDataRef.current = true;
          setTrackingData(data);
          setError(null);
        }
      } catch (err) {
        // Keep the already-loaded tracking screen steady on transient poll
        // errors — only surface a full-screen error before first data arrives.
        if (!cancelled && !hasDataRef.current) {
          setError(err.message || 'تعذر الاتصال بخادم التتبع');
        }
      } finally {
        inFlight = false;
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTrackingData();
    const interval = setInterval(fetchTrackingData, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [orderId]);

  if (loading) return <div className="loading-screen">جاري تحميل بيانات التتبع...</div>;

  if (error) {
    return (
      <div className="track-order-page">
        <div className="track-header">
          <Link to="/orders" className="back-btn">← العودة للطلبات</Link>
          <h1>تتبع الطلب</h1>
        </div>
        <div className="track-empty">
          <span className="empty-icon">📍</span>
          <h2>تعذر تحميل بيانات التتبع</h2>
          <p>{error}</p>
          <Link to="/orders" className="continue-shopping-btn">عرض طلباتي</Link>
        </div>
      </div>
    );
  }

  if (!trackingData || !trackingData.order) {
    return (
      <div className="track-order-page">
        <div className="track-header">
          <Link to="/orders" className="back-btn">← العودة للطلبات</Link>
          <h1>تتبع الطلب</h1>
        </div>
        <div className="track-empty">
          <span className="empty-icon">📍</span>
          <h2>لا توجد بيانات تتبع</h2>
          <p>تأكد من تسجيل الدخول لعرض بيانات التتبع</p>
          <Link to="/orders" className="continue-shopping-btn">عرض طلباتي</Link>
        </div>
      </div>
    );
  }

  const { order, trackingSteps } = trackingData;
  const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === order.status);
  const progress = order.status === 'delivered' ? 100 : Math.max(0, ((currentStepIndex + 1) / STATUS_STEPS.length) * 100);
  const isActive = ['pending', 'confirmed', 'processing', 'shipped'].includes(order.status);

  return (
    <div className="track-order-page">
      <div className="track-header">
        <Link to="/orders" className="back-btn">← العودة للطلبات</Link>
        <h1>تتبع الطلب #{order.orderNumber}</h1>
      </div>

      {/* Status Banner */}
      <div className={`live-status-banner ${order.status}`}>
        <div className="status-info">
          <span className="status-icon">{STATUS_INFO[order.status]?.icon || STATUS_STEPS[currentStepIndex]?.icon || '📦'}</span>
          <div>
            <span className="status-label">{STATUS_INFO[order.status]?.label || order.status}</span>
            <span className="status-desc">{STATUS_STEPS[currentStepIndex]?.description || ''}</span>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      {isActive && currentStepIndex >= 0 && (
        <div className="tracking-progress-card">
          <div className="progress-bar-container">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-steps">
            {STATUS_STEPS.map((step, index) => (
              <div
                key={step.key}
                className={`progress-step ${index <= currentStepIndex ? 'completed' : ''} ${index === currentStepIndex ? 'active' : ''}`}
              >
                <div className="step-icon-wrapper">
                  <span className="step-icon">{step.icon}</span>
                  {index === currentStepIndex && <span className="step-pulse"></span>}
                </div>
                <span className="step-label">{step.label}</span>
                {index === currentStepIndex && (
                  <span className="step-time">{formatTimeAgo(order.createdAt)}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status History Timeline */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className="tracking-timeline-card">
          <h3>📋 سجل حالة الطلب</h3>
          <div className="timeline-list">
            {[...order.statusHistory]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((entry, index) => {
                const statusInfo = STATUS_INFO[entry.status] || { label: entry.status, icon: '📍' };
                return (
                  <div key={entry.id || index} className={`timeline-item ${entry.status}`}>
                    <div className="timeline-dot">
                      <span>{statusInfo.icon}</span>
                    </div>
                    <div className="timeline-content">
                      <span className="timeline-status">{statusInfo.label}</span>
                      {entry.notes && <span className="timeline-note">{entry.notes}</span>}
                      <span className="timeline-time">{formatTimeAgo(entry.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Fallback: generic tracking steps when no status history */}
      {(!order.statusHistory || order.statusHistory.length === 0) && trackingSteps && trackingSteps.length > 0 && (
        <div className="tracking-timeline-card">
          <h3>📋 مراحل الطلب</h3>
          <div className="timeline-list">
            {trackingSteps.map((step, index) => {
              const statusInfo = STATUS_INFO[step.status] || { label: step.label || step.status, icon: '📍' };
              return (
                <div key={index} className={`timeline-item ${step.status}`}>
                  <div className="timeline-dot">
                    <span>{statusInfo.icon}</span>
                  </div>
                  <div className="timeline-content">
                    <span className="timeline-status">{statusInfo.label}</span>
                    {step.description && <span className="timeline-note">{step.description}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Items */}
      <div className="tracking-order-items">
        <h3>🛒 منتجات الطلب</h3>
        <div className="items-list">
          {order.items?.map(item => (
            <div key={item.id} className="tracking-item">
              <span className="item-image">{item.productImageUrl || '📦'}</span>
              <div className="item-details">
                <span className="item-name">{item.productNameAr || item.productName}</span>
                <span className="item-qty">الكمية: {item.quantity}</span>
              </div>
              <span className="item-price">{Number(item.totalPrice || 0).toFixed(2)} ر.س</span>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="tracking-summary">
        <div className="summary-row">
          <span>إجمالي المنتجات</span>
          <span>{Number(order.subtotal || 0).toFixed(2)} ر.س</span>
        </div>
        <div className="summary-row">
          <span>رسوم التوصيل</span>
          <span>{Number(order.deliveryFee || 0).toFixed(2)} ر.س</span>
        </div>
        <div className="summary-row total">
          <span>الإجمالي</span>
          <span>{Number(order.total || 0).toFixed(2)} ر.س</span>
        </div>
      </div>
    </div>
  );
}
