import { useI18n } from '../i18n';

// Modern SVG Icons for features
const DeliveryIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7" cy="17" r="2"/>
    <circle cx="17" cy="17" r="2"/>
    <path d="M5 17H3v-4.8a2 2 0 0 1 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H15"/>
    <path d="M15 17h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-3.5"/>
    <path d="M13.5 9V5H9"/>
    <path d="M13.5 9h-3L8 6H5"/>
    <path d="M9 9V5"/>
  </svg>
);

const FreshIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22c4.97 0 9-4.03 9-9V7c0-4.97-4.03-9-9-9S3 2.03 3 7v6c0 4.97 4.03 9 9 9z"/>
    <path d="M12 8v8"/>
    <path d="M8 12h8"/>
    <path d="M12 2v2"/>
    <path d="M12 20v2"/>
  </svg>
);

const PriceIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 6v12"/>
    <path d="M8 10h4a2 2 0 0 1 0 4H8"/>
    <path d="M12 14v2"/>
  </svg>
);

const SecureIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    <circle cx="12" cy="16" r="1"/>
  </svg>
);

const ReturnIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
    <path d="M12 7v5l4 2"/>
  </svg>
);

const FEATURES = [
  { Icon: DeliveryIcon, title: '10 Min Delivery', subtitle: 'Super fast', titleAr: 'توصيل 10 دقائق', subtitleAr: 'سريع جداً', color: '#f97316', bgColor: '#fff7ed' },
  { Icon: FreshIcon, title: 'Fresh & Quality', subtitle: 'Guaranteed', titleAr: 'طازج وجودة', subtitleAr: 'مضمون', color: '#22c55e', bgColor: '#f0fdf4' },
  { Icon: PriceIcon, title: 'Best Prices', subtitle: 'Every day', titleAr: 'أفضل الأسعار', subtitleAr: 'كل يوم', color: '#3b82f6', bgColor: '#eff6ff' },
  { Icon: SecureIcon, title: 'Secure Payment', subtitle: '100% safe', titleAr: 'دفع آمن', subtitleAr: '100% آمن', color: '#a855f7', bgColor: '#faf5ff' },
  { Icon: ReturnIcon, title: 'Easy Returns', subtitle: 'No hassle', titleAr: 'إرجاع سهل', subtitleAr: 'بدون تعقيد', color: '#ef4444', bgColor: '#fef2f2' },
];

export default function FeatureBar() {
  return (
    <div className="feature-bar">
      {FEATURES.map((feature, index) => (
        <div key={index} className="feature-item" style={{ '--feature-color': feature.color, '--feature-bg': feature.bgColor }}>
          <span className="feature-icon" style={{ color: feature.color, background: feature.bgColor }}>
            <feature.Icon />
          </span>
          <div className="feature-text">
            <span className="feature-title">{feature.titleAr}</span>
            <span className="feature-subtitle">{feature.subtitleAr}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
