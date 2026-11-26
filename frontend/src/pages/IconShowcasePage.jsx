import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as LuxuryIcons from '../assets/design-system-icons/concept-1-luxury/svg/LuxuryIcons';
import * as MinimalIcons from '../assets/design-system-icons/concept-2-minimal/svg/MinimalIcons';
import * as FuturisticIcons from '../assets/design-system-icons/concept-3-futuristic/svg/FuturisticIcons';
import './IconShowcasePage.css';

// ============================================
// ICON SHOWCASE PAGE - داخل التطبيق
// عرض تفاعلي لجميع الأيقونات المتميزة
// ============================================

const concepts = {
  luxury: {
    name: 'فاخر',
    nameEn: 'Luxury Premium',
    description: '3D + زجاجية + نيومورفيزم',
    descriptionEn: '3D + Glassmorphism + Neumorphism',
    color: '#FFD600',
    secondaryColor: '#00A651',
    icons: LuxuryIcons,
    bgGradient: 'linear-gradient(135deg, #FFD600 0%, #00A651 100%)',
  },
  minimal: {
    name: 'بسيط',
    nameEn: 'Minimal Modern',
    description: 'نظيف - أسلوب Apple',
    descriptionEn: 'Clean - Apple Design Style',
    color: '#1A1A2E',
    secondaryColor: '#6B7280',
    icons: MinimalIcons,
    bgGradient: 'linear-gradient(135deg, #1A1A2E 0%, #6B7280 100%)',
  },
  futuristic: {
    name: 'مستقبلي',
    nameEn: 'Futuristic AI',
    description: 'نيون + ذكاء اصطناعي',
    descriptionEn: 'Neon + AI Commerce',
    color: '#00FF88',
    secondaryColor: '#00D4FF',
    icons: FuturisticIcons,
    bgGradient: 'linear-gradient(135deg, #00FF88 0%, #00D4FF 100%)',
  },
};

const iconCategories = {
  navigation: {
    name: 'الملاحة',
    icons: ['HomeIcon', 'CategoriesIcon', 'SearchIcon', 'VoiceSearchIcon', 'AIAssistantIcon', 'CartIcon', 'OffersIcon', 'NotificationsIcon', 'ProfileIcon', 'LocationIcon'],
  },
  orders: {
    name: 'الطلبات',
    icons: ['OrdersIcon', 'TrackingIcon', 'WishlistIcon', 'WalletIcon', 'SettingsIcon', 'DarkModeIcon', 'SecurityIcon', 'RewardsIcon', 'MembershipIcon', 'SupportIcon', 'DeliveryPartnerIcon', 'CouponsIcon', 'RecentlyViewedIcon', 'RecommendedIcon', 'LanguageIcon', 'PaymentIcon', 'CreditCardIcon', 'CashIcon', 'UPIIcon', 'ReviewsIcon', 'RatingsIcon', 'LogoutIcon'],
  },
  categories: {
    name: 'الفئات',
    icons: ['GroceriesIcon', 'FreshFruitsIcon', 'VegetablesIcon', 'DairyIcon', 'BakeryIcon', 'MeatIcon', 'SeafoodIcon', 'FrozenFoodIcon', 'BeveragesIcon', 'SnacksIcon', 'PersonalCareIcon', 'BeautyIcon', 'MedicineIcon', 'BabyCareIcon', 'ElectronicsIcon'],
  },
  other: {
    name: 'أخرى',
    icons: ['CheckoutIcon', 'MapsIcon'],
  },
};

export default function IconShowcasePage() {
  const navigate = useNavigate();
  const [activeConcept, setActiveConcept] = useState('luxury');
  const [iconSize, setIconSize] = useState(48);
  const [darkMode, setDarkMode] = useState(false);
  const [activeCategory, setActiveCategory] = useState('navigation');
  const [hoveredIcon, setHoveredIcon] = useState(null);

  const currentConcept = concepts[activeConcept];
  const iconList = Object.entries(currentConcept.icons).filter(([name]) => 
    name.endsWith('Icon') && name !== 'default'
  );

  const filteredIcons = activeCategory === 'all' 
    ? iconList 
    : iconList.filter(([name]) => iconCategories[activeCategory]?.icons.includes(name));

  return (
    <div className={`icon-showcase-page ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="showcase-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          <span>رجوع</span>
        </button>
        <h1 className="showcase-title">
          <span className="gradient-text" style={{ background: currentConcept.bgGradient }}>
            نظام الأيقونات المتميز
          </span>
        </h1>
        <p className="showcase-subtitle">
          {currentConcept.description} | {currentConcept.descriptionEn}
        </p>
      </header>

      {/* Controls Bar */}
      <div className="controls-bar">
        {/* Concept Selector */}
        <div className="concept-selector">
          {Object.entries(concepts).map(([key, concept]) => (
            <button
              key={key}
              className={`concept-btn ${activeConcept === key ? 'active' : ''}`}
              style={{ 
                '--concept-color': concept.color,
                '--concept-gradient': concept.bgGradient 
              }}
              onClick={() => setActiveConcept(key)}
            >
              <div className="concept-preview" style={{ background: concept.bgGradient }}>
                {key === 'luxury' && '✨'}
                {key === 'minimal' && '◯'}
                {key === 'futuristic' && '⚡'}
              </div>
              <span>{concept.name}</span>
              <small>{concept.nameEn}</small>
            </button>
          ))}
        </div>

        {/* Size Control */}
        <div className="size-control">
          <label>الحجم:</label>
          <input
            type="range"
            min="16"
            max="96"
            value={iconSize}
            onChange={(e) => setIconSize(Number(e.target.value))}
            className="size-slider"
            style={{ '--accent-color': currentConcept.color }}
          />
          <span className="size-value" style={{ color: currentConcept.color }}>
            {iconSize}px
          </span>
        </div>

        {/* Dark Mode Toggle */}
        <button 
          className="dark-mode-toggle"
          onClick={() => setDarkMode(!darkMode)}
          style={{ '--accent-color': currentConcept.color }}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      {/* Category Filter */}
      <div className="category-filter">
        <button 
          className={`category-btn ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
          style={{ '--accent-color': currentConcept.color }}
        >
          الكل
        </button>
        {Object.entries(iconCategories).map(([key, category]) => (
          <button
            key={key}
            className={`category-btn ${activeCategory === key ? 'active' : ''}`}
            onClick={() => setActiveCategory(key)}
            style={{ '--accent-color': currentConcept.color }}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Icons Grid */}
      <div className="icons-grid">
        {filteredIcons.map(([name, IconComponent]) => {
          const isHovered = hoveredIcon === name;
          return (
            <div
              key={name}
              className={`icon-card ${isHovered ? 'hovered' : ''}`}
              onMouseEnter={() => setHoveredIcon(name)}
              onMouseLeave={() => setHoveredIcon(null)}
              style={{ 
                '--hover-color': currentConcept.color,
                '--hover-shadow': `${currentConcept.color}30`,
              }}
            >
              <div className="icon-preview">
                <IconComponent size={iconSize} color={activeConcept === 'minimal' && darkMode ? '#ffffff' : undefined} />
              </div>
              <div className="icon-info">
                <span className="icon-name">{name.replace('Icon', '')}</span>
                <span className="icon-name-ar">
                  {name === 'HomeIcon' && 'الرئيسية'}
                  {name === 'CategoriesIcon' && 'الفئات'}
                  {name === 'SearchIcon' && 'بحث'}
                  {name === 'VoiceSearchIcon' && 'بحث صوتي'}
                  {name === 'AIAssistantIcon' && 'مساعد ذكي'}
                  {name === 'CartIcon' && 'سلة'}
                  {name === 'OffersIcon' && 'عروض'}
                  {name === 'NotificationsIcon' && 'إشعارات'}
                  {name === 'ProfileIcon' && 'حساب'}
                  {name === 'LocationIcon' && 'موقع'}
                  {name === 'OrdersIcon' && 'طلبات'}
                  {name === 'TrackingIcon' && 'تتبع'}
                  {name === 'WishlistIcon' && 'مفضلة'}
                  {name === 'WalletIcon' && 'محفظة'}
                  {name === 'SettingsIcon' && 'إعدادات'}
                  {name === 'DarkModeIcon' && 'وضع ليلي'}
                  {name === 'SecurityIcon' && 'أمان'}
                  {name === 'RewardsIcon' && 'مكافآت'}
                  {name === 'MembershipIcon' && 'عضوية'}
                  {name === 'SupportIcon' && 'دعم'}
                  {name === 'DeliveryPartnerIcon' && 'مندوب'}
                  {name === 'CouponsIcon' && 'كوبونات'}
                  {name === 'RecentlyViewedIcon' && 'شوهد مؤخراً'}
                  {name === 'RecommendedIcon' && 'موصى به'}
                  {name === 'LanguageIcon' && 'لغة'}
                  {name === 'PaymentIcon' && 'دفع'}
                  {name === 'CreditCardIcon' && 'بطاقة'}
                  {name === 'CashIcon' && 'نقدي'}
                  {name === 'UPIIcon' && 'UPI'}
                  {name === 'ReviewsIcon' && 'تقييمات'}
                  {name === 'RatingsIcon' && 'تقييم'}
                  {name === 'LogoutIcon' && 'خروج'}
                  {name === 'GroceriesIcon' && 'بقالة'}
                  {name === 'FreshFruitsIcon' && 'فواكه'}
                  {name === 'VegetablesIcon' && 'خضروات'}
                  {name === 'DairyIcon' && 'ألبان'}
                  {name === 'BakeryIcon' && 'مخبوزات'}
                  {name === 'MeatIcon' && 'لحوم'}
                  {name === 'SeafoodIcon' && 'بحري'}
                  {name === 'FrozenFoodIcon' && 'مجمد'}
                  {name === 'BeveragesIcon' && 'مشروبات'}
                  {name === 'SnacksIcon' && 'وجبات'}
                  {name === 'PersonalCareIcon' && 'عناية'}
                  {name === 'BeautyIcon' && 'جمال'}
                  {name === 'MedicineIcon' && 'دواء'}
                  {name === 'BabyCareIcon' && 'أطفال'}
                  {name === 'ElectronicsIcon' && 'إلكترونيات'}
                  {name === 'CheckoutIcon' && 'دفع'}
                  {name === 'MapsIcon' && 'خرائط'}
                </span>
              </div>
              {isHovered && (
                <div className="icon-hover-effect" style={{ background: currentConcept.bgGradient }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Stats Footer */}
      <div className="showcase-footer">
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-number" style={{ color: currentConcept.color }}>
              {filteredIcons.length}
            </span>
            <span className="stat-label">أيقونة</span>
          </div>
          <div className="stat-item">
            <span className="stat-number" style={{ color: currentConcept.color }}>
              3
            </span>
            <span className="stat-label">مفاهيم</span>
          </div>
          <div className="stat-item">
            <span className="stat-number" style={{ color: currentConcept.color }}>
              147
            </span>
            <span className="stat-label">إجمالي</span>
          </div>
          <div className="stat-item">
            <span className="stat-number" style={{ color: currentConcept.color }}>
              SVG
            </span>
            <span className="stat-label">التنسيق</span>
          </div>
        </div>
      </div>
    </div>
  );
}
