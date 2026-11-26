import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';

const benefits = [
  { icon: '🚚', title: 'توصيل مجاني', desc: 'بدون رسوم توصيل على جميع طلباتك' },
  { icon: '🏷️', title: 'عروض حصرية', desc: 'خصومات خاصة لأعضاء Plus فقط' },
  { icon: '⚡', title: 'أولوية التوصيل', desc: 'طلباتك في مقدمة قائمة التنفيذ' },
  { icon: '🎁', title: 'مفاجآت شهرية', desc: 'كوبونات وعروض مخصصة لك' },
];

export default function Plus() {
  const { t } = useI18n();
  return (
    <div className="product-detail-page" dir="rtl">
      <div className="product-detail-header">
        <Link to="/" className="back-btn">← العودة</Link>
      </div>
      <div className="product-detail-content" style={{ display: 'block', maxWidth: '720px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '56px', marginBottom: '8px' }}>👑</div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>Skey Store Plus</h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>عضوية مميزة لتجربة تسوق أذكى وأسرع</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {benefits.map(b => (
            <div key={b.title} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>{b.icon}</div>
              <h3 style={{ fontWeight: '700', marginBottom: '4px' }}>{b.title}</h3>
              <p style={{ color: '#64748b', fontSize: '14px' }}>{b.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '16px', padding: '20px', textAlign: 'center', marginBottom: '24px' }}>
          <p style={{ fontWeight: '700', color: '#92400e', marginBottom: '12px' }}>
            الاشتراك في Plus يتطلب حسابًا في المتجر
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" style={{ background: '#16a34a', color: '#fff', padding: '12px 28px', borderRadius: '12px', fontWeight: '700', textDecoration: 'none' }}>
              إنشاء حساب جديد
            </Link>
            <Link to="/login" style={{ background: '#fff', color: '#16a34a', border: '2px solid #16a34a', padding: '10px 28px', borderRadius: '12px', fontWeight: '700', textDecoration: 'none' }}>
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
