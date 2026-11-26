import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiGet, clearAuth } from '../config/api';

export default function Profile({ user, setUser }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [addresses, setAddresses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiGet('/auth/me');
        if (data) {
          localStorage.setItem('user', JSON.stringify(data));
          setUser(data);
        }
      } catch (err) {
        setError(err.message || 'تعذر تحميل بيانات الملف الشخصي.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    navigate('/login');
  };

  if (loading && user) return <div className="loading-screen">جاري التحميل...</div>;

  if (!user) {
    return (
      <div className="profile-page">
        <div className="not-logged-in">
          <span className="icon">👤</span>
          <h2>يرجى تسجيل الدخول</h2>
          <p>سجل دخولك للوصول إلى ملفك الشخصي</p>
          <Link to="/login" className="login-btn">تسجيل الدخول</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <Link to="/" className="back-btn">← العودة للرئيسية</Link>
        <h1>الملف الشخصي</h1>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <div className="profile-info">
            <div className="avatar">{user.firstName?.[0] || '👤'}</div>
            <h3>{user.firstName} {user.lastName}</h3>
            <p>{user.email}</p>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="save-btn logout-btn" onClick={handleLogout}>
            تسجيل الخروج
          </button>
          
          <nav className="profile-nav">
            <button 
              className={activeTab === 'profile' ? 'active' : ''}
              onClick={() => setActiveTab('profile')}
            >
              المعلومات الشخصية
            </button>
            <button 
              className={activeTab === 'addresses' ? 'active' : ''}
              onClick={() => setActiveTab('addresses')}
            >
              العناوين
            </button>
            <button 
              className={activeTab === 'notifications' ? 'active' : ''}
              onClick={() => setActiveTab('notifications')}
            >
              الإشعارات
            </button>
            <button 
              className={activeTab === 'wallet' ? 'active' : ''}
              onClick={() => setActiveTab('wallet')}
            >
              المحفظة
            </button>
          </nav>
        </div>

        <div className="profile-main">
          {activeTab === 'profile' && (
            <div className="profile-form">
              <h2>المعلومات الشخصية</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>الاسم الأول</label>
                  <input type="text" defaultValue={user.firstName} />
                </div>
                <div className="form-group">
                  <label>الاسم الأخير</label>
                  <input type="text" defaultValue={user.lastName} />
                </div>
              </div>
              <div className="form-group">
                <label>البريد الإلكتروني</label>
                <input type="email" defaultValue={user.email} readOnly />
              </div>
              <div className="form-group">
                <label>رقم الجوال</label>
                <input type="tel" defaultValue={user.phone} />
              </div>
              <button className="save-btn">حفظ التغييرات</button>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="addresses-section">
              <h2>عناويني</h2>
              {addresses.length === 0 ? (
                <div className="empty-state">
                  <p>لا توجد عناوين محفوظة</p>
                  <button className="add-btn">+ إضافة عنوان</button>
                </div>
              ) : (
                addresses.map(addr => (
                  <div key={addr.id} className="address-card">
                    <div className="address-type">{addr.type}</div>
                    <p>{addr.street}</p>
                    <p>{addr.city}</p>
                    <div className="address-actions">
                      <button>تعديل</button>
                      <button>حذف</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="notifications-settings">
              <h2>إعدادات الإشعارات</h2>
              <div className="setting-item">
                <span>إشعارات الطلبات</span>
                <label className="toggle">
                  <input type="checkbox" defaultChecked />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <span>العروض والتخفيضات</span>
                <label className="toggle">
                  <input type="checkbox" defaultChecked />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <span>إشعارات البريد الإلكتروني</span>
                <label className="toggle">
                  <input type="checkbox" defaultChecked />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'wallet' && (
            <div className="wallet-section">
              <h2>محفظتي</h2>
              <div className="wallet-balance">
                <span className="balance-label">الرصيد الحالي</span>
                <span className="balance-amount">0.00 ر.س</span>
              </div>
              <button className="add-balance-btn">+ شحن الرصيد</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
