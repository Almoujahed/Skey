import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';

// Modern SVG Icons
const LocationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.35-4.35"/>
  </svg>
);

const OffersIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

const WishlistIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);

const CartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"/>
    <circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
  </svg>
);

const UserIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const ETHIOPIAN_CITIES = [
  { id: 'addis-ababa', nameAr: 'أديس أبابا', nameEn: 'Addis Ababa' },
  { id: 'dire-dawa', nameAr: 'ديري داوا', nameEn: 'Dire Dawa' },
  { id: 'mekelle', nameAr: 'ميكيلي', nameEn: 'Mekelle' },
  { id: 'adama', nameAr: 'أداما', nameEn: 'Adama' },
  { id: 'awassa', nameAr: 'أواسا', nameEn: 'Awassa' },
  { id: 'bahir-dar', nameAr: 'بحر دار', nameEn: 'Bahir Dar' },
  { id: 'gondar', nameAr: 'جوندار', nameEn: 'Gondar' },
  { id: 'dessie', nameAr: 'ديسي', nameEn: 'Dessie' },
  { id: 'jimma', nameAr: 'جيما', nameEn: 'Jimma' },
  { id: 'harar', nameAr: 'هرر', nameEn: 'Harar' },
  { id: 'jijiga', nameAr: 'جيجيغا', nameEn: 'Jijiga' },
  { id: 'shashamane', nameAr: 'شاشاماني', nameEn: 'Shashamane' },
  { id: 'bishoftu', nameAr: 'بيشوفتو', nameEn: 'Bishoftu' },
  { id: 'arba-minch', nameAr: 'أربا مينتش', nameEn: 'Arba Minch' },
  { id: 'hosaena', nameAr: 'هوساينا', nameEn: 'Hosaena' },
];

export default function Header({ cartCount, onCartClick, searchQuery, onSearchChange, user, onLocationClick }) {
  const { t, locale } = useI18n();
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const navigate = useNavigate();

  const cityId = localStorage.getItem('blinkit-city') || 'addis-ababa';
  const city = ETHIOPIAN_CITIES.find(c => c.id === cityId);
  const cityDisplay = city ? (locale === 'ar' ? city.nameAr : city.nameEn) : 'أديس أبابا';

  return (
    <header className="blinkit-header">
      <div className="header-container">
        {/* Location Selector */}
        <div className="header-location" onClick={onLocationClick} style={{ cursor: 'pointer' }}>
          <span className="location-pin"><LocationIcon /></span>
          <div className="location-text">
            <span className="location-city">{cityDisplay}</span>
            <span className="location-label">{t('location.deliverToHome') || 'التوصيل للمنزل'}</span>
          </div>
          <span className="location-chevron"><ChevronDownIcon /></span>
        </div>

        {/* Logo */}
        <Link to="/" className="header-logo">
          <div className="logo-mark">
            <svg className="logo-leaf" width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#f97316"/>
              <path d="M12 6v6l4 2" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
            <span className="logo-text">Skey Store</span>
          </div>
          <span className="logo-tagline">{t('app.tagline') || 'بقالتك في يدك'}</span>
        </Link>

        {/* Search Bar */}
        <div className={`header-search ${isSearchFocused ? 'focused' : ''}`}>
          <input 
            type="text" 
            placeholder={t('search.placeholder') || 'ابحث عن منتجات، علامات تجارية وأكثر...'}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          <button className="search-btn">
            <SearchIcon />
          </button>
        </div>

        {/* Right Actions */}
        <div className="header-actions">
          <button className="action-btn offers-btn" onClick={() => navigate('/icons')}>
            <span className="action-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
              </svg>
            </span>
            <span className="action-label">الأيقونات</span>
          </button>
          
          <button className="action-btn offers-btn">
            <span className="action-icon"><OffersIcon /></span>
            <span className="action-label">{t('nav.offers') || 'العروض'}</span>
          </button>
          
          <button className="action-btn wishlist-btn">
            <span className="action-icon"><WishlistIcon /></span>
            <span className="action-label">{t('nav.wishlist') || 'المفضلة'}</span>
          </button>
          
          <button className="action-btn cart-btn" onClick={onCartClick}>
            <span className="action-icon"><CartIcon /></span>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            <span className="action-label">{t('nav.cart') || 'السلة'}</span>
          </button>
          
          {user ? (
            <div className="user-avatar">
              <span className="avatar-img"><UserIcon /></span>
              <span className="online-indicator"></span>
            </div>
          ) : (
            <Link to="/login" className="action-btn login-btn">
              <span className="action-icon"><UserIcon /></span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
