import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiPost } from '../config/api';

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await apiPost('/auth/login', { email, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      navigate(data.user?.role === 'admin' || data.user?.role === 'super_admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message || 'حدث خطأ. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-logo">
          <span className="logo-icon">🛒</span>
          <h1>Skey Store</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <h2>تسجيل الدخول</h2>
          
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="أدخل بريدك الإلكتروني"
            />
          </div>
          
          <div className="form-group">
            <label>كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="أدخل كلمة المرور"
            />
          </div>
          
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'جاري التحميل...' : 'تسجيل الدخول'}
          </button>
        </form>
        
        <div className="auth-footer">
          <p>ليس لديك حساب؟ <Link to="/register">سجل الآن</Link></p>
          <Link to="/" className="back-link">← العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
