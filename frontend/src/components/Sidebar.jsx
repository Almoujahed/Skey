import { useI18n } from '../i18n';

const SIDEBAR_CATEGORIES = [
  { id: 'home', name: 'الرئيسية', icon: '🏠', active: true },
  { id: 'vegetables-fruits', name: 'خضروات وفواكه', icon: '🍎' },
  { id: 'dairy-eggs', name: 'ألبان وبيض', icon: '🥛' },
  { id: 'beverages', name: 'مشروبات', icon: '🥤' },
  { id: 'snacks', name: 'وجبات خفيفة', icon: '🍿' },
  { id: 'grocery', name: 'بقالة ومواد أساسية', icon: '🍞' },
  { id: 'personal-care', name: 'عناية شخصية', icon: '🧴' },
  { id: 'household', name: 'منزلية', icon: '🧹' },
  { id: 'baby-care', name: 'عناية بالأطفال', icon: '👶' },
  { id: 'pharmacy', name: 'صيدلية', icon: '💊' },
];

export default function Sidebar({ selectedCategory, onSelect }) {
  const { t } = useI18n();

  return (
    <aside className="blinkit-sidebar">
      <nav className="sidebar-nav">
        {SIDEBAR_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`sidebar-item ${selectedCategory === cat.id || (cat.id === 'home' && selectedCategory === 'all') ? 'active' : ''}`}
            onClick={() => onSelect(cat.id === 'home' ? 'all' : cat.id)}
          >
            <span className="sidebar-icon">{cat.icon}</span>
            <span className="sidebar-label">{cat.name}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
