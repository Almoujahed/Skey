import { useI18n } from '../i18n';

// Modern SVG Icons for categories
const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const FruitsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2z"/>
    <path d="M12 6v8l4 2"/>
    <path d="M12 6c0-2 1-3 3-3"/>
  </svg>
);

const DairyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 2h8l4 10v10H4V12l4-10z"/>
    <line x1="8" y1="2" x2="8" y2="12"/>
    <line x1="16" y1="2" x2="16" y2="12"/>
    <line x1="4" y1="12" x2="20" y2="12"/>
  </svg>
);

const BeveragesIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 8h1a4 4 0 1 0 0-8h-2"/>
    <path d="M3 8h14v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/>
    <line x1="6" y1="2" x2="6" y2="4"/>
    <line x1="10" y1="2" x2="10" y2="4"/>
    <line x1="14" y1="2" x2="14" y2="4"/>
  </svg>
);

const SnacksIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 0 0 0-8h-2"/>
    <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
    <path d="M6 1v3"/>
    <path d="M10 1v3"/>
    <path d="M14 1v3"/>
  </svg>
);

const GroceryIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
);

const PersonalCareIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    <path d="M12 8v8"/>
    <path d="M8 12h8"/>
  </svg>
);

const HouseholdIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const BabyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="4" r="2"/>
    <path d="M10 8h4"/>
    <path d="M8 12v8"/>
    <path d="M16 12v8"/>
    <path d="M6 16h12"/>
  </svg>
);

const PharmacyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <line x1="12" y1="8" x2="12" y2="16"/>
    <line x1="8" y1="12" x2="16" y2="12"/>
  </svg>
);

const MENU_ITEMS = [
  { id: 'home', name: 'الرئيسية', Icon: HomeIcon },
  { id: 'vegetables-fruits', name: 'خضروات وفواكه', Icon: FruitsIcon },
  { id: 'dairy-eggs', name: 'ألبان وبيض', Icon: DairyIcon },
  { id: 'beverages', name: 'مشروبات', Icon: BeveragesIcon },
  { id: 'snacks', name: 'وجبات خفيفة', Icon: SnacksIcon },
  { id: 'grocery', name: 'بقالة ومواد أساسية', Icon: GroceryIcon },
  { id: 'personal-care', name: 'عناية شخصية', Icon: PersonalCareIcon },
  { id: 'household', name: 'منزلية', Icon: HouseholdIcon },
  { id: 'baby-care', name: 'عناية بالأطفال', Icon: BabyIcon },
  { id: 'pharmacy', name: 'صيدلية', Icon: PharmacyIcon },
];

export default function DashboardMenu({ selectedCategory, onSelect }) {
  const { t } = useI18n();

  return (
    <nav className="dashboard-menu">
      <div className="dashboard-menu-nav">
        {MENU_ITEMS.map(cat => (
          <button
            key={cat.id}
            className={`dashboard-menu-item ${selectedCategory === cat.id || (cat.id === 'home' && selectedCategory === 'all') ? 'active' : ''}`}
            onClick={() => onSelect(cat.id === 'home' ? 'all' : cat.id)}
          >
            <span className="dashboard-menu-icon">
              <cat.Icon />
            </span>
            <span className="dashboard-menu-label">{cat.name}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
