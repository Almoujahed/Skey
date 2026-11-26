import { useI18n } from '../i18n';

// Modern SVG Icons for Hero
const LightningIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
);

const LeafIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.5C13.5 5 17 5 17 5s-2 3.5-2 6.5c0 2.5 1.5 5 1.5 5s-2.5 1-5.5 1z"/>
    <path d="M11 20c0-3 2-5.5 2-5.5"/>
  </svg>
);

const StarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#fbbf24" stroke="#fbbf24" strokeWidth="1.5">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const TruckIcon = () => (
  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2"/>
    <path d="M16 8h4l3 3v5h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const PackageIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const CarrotIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.27 21.7s9.87-3.5 12.55-6.36c2.67-2.85 4.15-9.57 4.15-9.57S12.27 7.7 9.6 10.55C6.93 13.4 2.27 21.7 2.27 21.7z"/>
    <path d="M8.64 14l-2.05-2.04M15.34 15l-2.46-2.46"/>
    <path d="M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s2 1.33 2 3.5S18 16 18 16s1.86-2 3.5-2S22 9 22 9z"/>
  </svg>
);

const MilkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 2h8l4 10v10H4V12l4-10z"/>
    <line x1="8" y1="2" x2="8" y2="12"/>
    <line x1="16" y1="2" x2="16" y2="12"/>
    <line x1="4" y1="12" x2="20" y2="12"/>
  </svg>
);

const BreadIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18.5 4c-1.5 0-3 1-3.5 2.5C14 5 12.5 4 11 4c-3 0-5 2-5 5 0 2 1 3 2 4l1 8h8l1-8c1-1 2-2 2-4 0-3-2-5-5-5z"/>
  </svg>
);

export default function HeroBanner() {
  const { t } = useI18n();

  return (
    <section className="hero-banner">
      <div className="hero-banner-content">
        <div className="hero-banner-text">
          <div className="delivery-badge">
            <span className="badge-icon"><LightningIcon /></span>
            <span className="badge-text">{t('hero.deliveryIn') || 'التوصيل خلال'}</span>
            <span className="badge-time">10 {t('common.minutes') || 'دقائق'}</span>
          </div>
          
          <h1 className="hero-title">
            <span className="title-line">{t('hero.title') || 'بقالتك'}</span>
            <span className="title-line highlight">{t('hero.highlight') || 'في يدك.'}</span>
          </h1>
          
          <p className="hero-description">
            {t('hero.description') || 'بقالة طازجة، مستلزمات يومية وأكثر - يتم توصيلها إلى باب منزلك.'}
          </p>
          
          <div className="hero-buttons">
            <button className="btn-shop-now" onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
              <span>{t('hero.shopNow') || 'تسوق الآن'}</span>
              <span className="btn-arrow"><ArrowRightIcon /></span>
            </button>
            <button className="btn-see-offers">
              <span className="btn-icon"><LeafIcon /></span>
              <span>{t('hero.seeOffers') || 'شاهد العروض'}</span>
            </button>
          </div>
          
          <div className="hero-social-proof">
            <div className="customer-avatars">
              <span className="avatar"><UserIcon /></span>
              <span className="avatar"><UserIcon /></span>
              <span className="avatar"><UserIcon /></span>
              <span className="avatar"><UserIcon /></span>
            </div>
            <span className="social-text">100K+ {t('hero.happyCustomers') || 'عميل سعيد'}</span>
            <span className="rating"><StarIcon /> 4.9 (2.3K {t('hero.reviews') || 'تقييم'})</span>
          </div>
        </div>
        
        <div className="hero-banner-image">
          <div className="delivery-scene">
            <div className="delivery-bike">
              <span className="bike-icon"><TruckIcon /></span>
              <div className="delivery-bag">
                <span className="bag-logo">Skey Store</span>
                <div className="bag-items">
                  <span><CarrotIcon /></span>
                  <span><MilkIcon /></span>
                  <span><BreadIcon /></span>
                </div>
              </div>
            </div>
            <div className="delivery-person">
              <span className="person-helmet">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a5 5 0 0 1 5 5v2a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z"/>
                  <path d="M9 22v-4h6v4"/>
                  <path d="M7 14h10"/>
                </svg>
              </span>
              <span className="person-body">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                  <path d="M12 11v4"/>
                  <path d="M9 15l3 3 3-3"/>
                </svg>
              </span>
            </div>
          </div>
          
          <div className="live-tracking-btn">
            <span className="tracking-icon"><PackageIcon /></span>
            <div className="tracking-text">
              <span className="tracking-title">{t('hero.liveTracking') || 'تتبع مباشر'}</span>
              <span className="tracking-subtitle">{t('hero.ofYourOrder') || 'لطلبك'}</span>
            </div>
            <span className="tracking-arrow"><ArrowRightIcon /></span>
          </div>
        </div>
      </div>
      
      {/* Floating decorative elements */}
      <div className="floating-elements">
        <span className="float-item" style={{'--i': 0}}>
          <CarrotIcon />
        </span>
        <span className="float-item" style={{'--i': 1}}>
          <MilkIcon />
        </span>
        <span className="float-item" style={{'--i': 2}}>
          <BreadIcon />
        </span>
        <span className="float-item" style={{'--i': 3}}>
          <LeafIcon />
        </span>
      </div>
    </section>
  );
}
