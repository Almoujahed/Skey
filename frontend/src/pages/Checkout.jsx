import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from '../components/LocationPicker';
import { apiGet, apiPost } from '../config/api';

export default function Checkout({ cart, cartTotal, user, clearCart }) {
  const { cities } = useLocation();
  const [step, setStep] = useState(1);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [address, setAddress] = useState({
    street: '',
    building: '',
    apartment: '',
    city: 'addis-ababa',
    phone: '',
    instructions: '',
  });
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addressesError, setAddressesError] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    const loadCheckoutData = async () => {
      const [addressesResult, methodsResult] = await Promise.allSettled([
        apiGet('/addresses'),
        apiGet('/orders/payment-methods'),
      ]);

      if (addressesResult.status === 'fulfilled') {
        const addresses = Array.isArray(addressesResult.value) ? addressesResult.value : [];
        setSavedAddresses(addresses);
        const defaultAddress = addresses.find(a => a.isDefault) || addresses[0];
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
        } else {
          setShowAddressForm(true);
        }
      } else {
        setAddressesError(addressesResult.reason?.message || 'تعذر تحميل العناوين المحفوظة');
        setShowAddressForm(true);
      }

      if (methodsResult.status === 'fulfilled') {
        const methods = (methodsResult.value && methodsResult.value.methods) || [];
        setPaymentMethods(methods);
        const firstActive = methods.find(m => m.isActive) || methods[0];
        if (firstActive) setPaymentMethod(firstActive.code);
      } else {
        setPaymentError(methodsResult.reason?.message || 'تعذر تحميل طرق الدفع');
      }

      setPageLoading(false);
    };
    loadCheckoutData();
  }, []);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!showAddressForm && selectedAddressId) {
      setStep(2);
      return;
    }
    setLoading(true);
    try {
      const selectedCity = cities.find(c => c.id === address.city);
      const created = await apiPost('/addresses', {
        label: 'المنزل',
        city: selectedCity?.name || address.city,
        streetAddress: address.street,
        buildingName: address.building,
        apartmentNumber: address.apartment || undefined,
      });
      if (created?.id) {
        setSavedAddresses(prev => [...prev, created]);
        setSelectedAddressId(created.id);
      }
      setStep(2);
    } catch (err) {
      setError(err?.message || 'تعذر حفظ العنوان. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!selectedAddressId) {
      setError('يرجى اختيار عنوان التوصيل أولاً');
      return;
    }
    if (!paymentMethod) {
      setError('يرجى اختيار طريقة الدفع');
      return;
    }
    setLoading(true);
    try {
      const order = await apiPost('/orders', {
        addressId: selectedAddressId,
        paymentMethod,
        items: cart.map(item => ({ productId: item.id, quantity: item.quantity })),
        notes: address.instructions || undefined,
      });
      setCreatedOrder(order);
      if (typeof clearCart === 'function') clearCart();
      setStep(3);
    } catch (err) {
      setError(err?.message || 'تعذر إنشاء الطلب. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && step !== 3) {
    return (
      <div className="checkout-page">
        <div className="cart-empty">
          <span className="empty-icon">🛒</span>
          <h2>عربة التسوق فارغة</h2>
          <Link to="/" className="continue-shopping-btn">مواصلة التسوق</Link>
        </div>
      </div>
    );
  }

  if (pageLoading) {
    return <div className="loading-screen">جاري التحميل...</div>;
  }

  const selectedSavedAddress = savedAddresses.find(a => a.id === selectedAddressId);
  const selectedCity = cities.find(c => c.id === address.city);
  const cityName = selectedSavedAddress?.city || selectedCity?.name || 'أديس أبابا';

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <Link to="/cart" className="back-btn">← العودة للعربة</Link>
        <h1>إتمام الطلب</h1>
      </div>

      <div className="checkout-steps">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <span className="step-number">1</span>
          <span>العنوان</span>
        </div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <span className="step-number">2</span>
          <span>الدفع</span>
        </div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <span className="step-number">3</span>
          <span>التأكيد</span>
        </div>
      </div>

      {step === 1 && (
        <form onSubmit={handleAddressSubmit} className="checkout-form">
          <h2>عنوان التوصيل</h2>

          {addressesError && (
            <div role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
              {addressesError}
            </div>
          )}

          {!showAddressForm && savedAddresses.length > 0 && (
            <div className="form-group">
              {savedAddresses.map(addr => (
                <label
                  key={addr.id}
                  className={`payment-method ${selectedAddressId === addr.id ? 'selected' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}
                >
                  <input
                    type="radio"
                    name="saved-address"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                  />
                  <span>
                    {addr.label ? `${addr.label} — ` : ''}{addr.city}، {addr.street}
                    {addr.building ? `، مبنى ${addr.building}` : ''}
                  </span>
                </label>
              ))}
              <button
                type="button"
                className="checkout-btn"
                style={{ marginTop: '12px', background: '#fff', color: 'inherit', border: '1px solid #ddd' }}
                onClick={() => setShowAddressForm(true)}
              >
                إضافة عنوان جديد
              </button>
            </div>
          )}

          {showAddressForm && (
            <>
              {savedAddresses.length > 0 && (
                <button
                  type="button"
                  className="checkout-btn"
                  style={{ marginBottom: '16px', background: '#fff', color: 'inherit', border: '1px solid #ddd' }}
                  onClick={() => setShowAddressForm(false)}
                >
                  اختيار عنوان محفوظ
                </button>
              )}
              <div className="form-group">
                <label>الشارع</label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({...address, street: e.target.value})}
                  required
                  placeholder="اسم الشارع"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>رقم المبنى</label>
                  <input
                    type="text"
                    value={address.building}
                    onChange={(e) => setAddress({...address, building: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>رقم الشقة</label>
                  <input
                    type="text"
                    value={address.apartment}
                    onChange={(e) => setAddress({...address, apartment: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>المدينة</label>
                <select
                  value={address.city}
                  onChange={(e) => setAddress({...address, city: e.target.value})}
                >
                  {cities.map(city => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>رقم الجوال</label>
                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setAddress({...address, phone: e.target.value})}
                  required
                  placeholder="09xxxxxxxx"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>تعليمات التوصيل (اختياري)</label>
            <textarea
              value={address.instructions}
              onChange={(e) => setAddress({...address, instructions: e.target.value})}
              placeholder="أي تعليمات خاصة للتوصيل"
            />
          </div>

          {error && (
            <div role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="checkout-btn" disabled={loading}>
            {loading ? 'جاري الحفظ...' : 'متابعة'}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handlePaymentSubmit} className="checkout-form">
          <h2>طريقة الدفع</h2>

          {paymentError && (
            <div role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
              {paymentError}
            </div>
          )}

          {paymentMethods.length === 0 && !paymentError ? (
            <p style={{ textAlign: 'center', color: '#666', padding: '16px' }}>
              لا توجد طرق دفع متاحة حاليًا
            </p>
          ) : (
            <div className="payment-methods">
              {paymentMethods.map(method => {
                const enabled = method.status === 'enabled' && method.selectable !== false;
                return (
                  <label
                    key={method.code}
                    className={`payment-method ${paymentMethod === method.code ? 'selected' : ''} ${enabled ? '' : 'disabled'}`}
                    style={enabled ? undefined : { opacity: 0.6, cursor: 'not-allowed' }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.code}
                      disabled={!enabled}
                      checked={paymentMethod === method.code}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">{method.code === 'cash' ? '💵' : '💳'}</span>
                    <span>
                      {method.nameAr || method.name}
                      {enabled
                        ? method.code === 'cash' ? ' (نقدي)' : ''
                        : ` — ${method.customerNote || 'غير متاح حالياً'}`}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          <div className="delivery-estimate">
            <h3>📍 تقدير التوصيل</h3>
            <div className="estimate-row">
              <span>المدينة:</span>
              <strong>{cityName}</strong>
            </div>
            <div className="estimate-row">
              <span>مدة التوصيل المتوقعة:</span>
              <strong className="delivery-time">15-30 دقيقة</strong>
            </div>
            <div className="estimate-row">
              <span>رسوم التوصيل:</span>
              <strong className="free-delivery">مجاني</strong>
            </div>
          </div>

          <div className="order-summary">
            <h3>ملخص الطلب</h3>
            <div className="summary-row">
              <span>المجموع الفرعي</span>
              <span>{cartTotal.toFixed(2)} بير</span>
            </div>
            <div className="summary-row">
              <span>رسوم التوصيل</span>
              <span className="free-delivery">مجاني</span>
            </div>
            <div className="summary-row total">
              <span>الإجمالي</span>
              <span>{cartTotal.toFixed(2)} بير</span>
            </div>
          </div>

          {error && (
            <div role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="checkout-btn" disabled={loading || paymentMethods.length === 0}>
            {loading ? 'جاري المعالجة...' : 'تأكيد الطلب'}
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="order-success">
          <div className="success-icon">✅</div>
          <h2>تم تأكيد طلبك بنجاح!</h2>
          <p>سنقوم بإرسال تأكيد الطلب إلى بريدك الإلكتروني</p>
          <p className="order-number">رقم الطلب: {createdOrder?.orderNumber || '—'}</p>
          <div className="delivery-info">
            <span>📍 مدينة التوصيل: {cityName}</span>
            <span>⏱️ وقت التوصيل المتوقع: 15-30 دقيقة</span>
          </div>
          <Link to="/orders" className="view-orders-btn">عرض طلباتي</Link>
          <Link to="/" className="continue-shopping-btn">مواصلة التسوق</Link>
        </div>
      )}
    </div>
  );
}
