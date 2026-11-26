import { CategoryIcon3D } from './Icon3D';

const CATEGORIES = [
  { id: 'vegetables-fruits', name: 'خضروات وفواكه', nameEn: 'Fruits & Vegetables', icon: '🥬', color: '#16a34a', bg: '#dcfce7' },
  { id: 'dairy-breakfast', name: 'ألبان وإفطار', nameEn: 'Dairy & Breakfast', icon: '🥛', color: '#d97706', bg: '#fef3c7' },
  { id: 'cold-drinks-juices', name: 'مشروبات باردة', nameEn: 'Cold Drinks', icon: '🧃', color: '#2563eb', bg: '#dbeafe' },
  { id: 'instant-frozen', name: 'طعام فوري ومجمد', nameEn: 'Instant & Frozen', icon: '🍕', color: '#dc2626', bg: '#fee2e2' },
  { id: 'tea-coffee', name: 'شاي وقهوة', nameEn: 'Tea & Coffee', icon: '☕', color: '#92400e', bg: '#fef3c7' },
  { id: 'bakery-biscuits', name: 'مخبوزات وبسكويت', nameEn: 'Bakery & Biscuits', icon: '🍞', color: '#ea580c', bg: '#ffedd5' },
  { id: 'sweet-tooth', name: 'حلويات', nameEn: 'Sweets', icon: '🍫', color: '#db2777', bg: '#fce7f3' },
  { id: 'atta-rice-dal', name: 'دقيق وأرز', nameEn: 'Flour & Rice', icon: '🌾', color: '#a16207', bg: '#fef9c3' },
  { id: 'personal-care', name: 'عناية شخصية', nameEn: 'Personal Care', icon: '🧴', color: '#db2777', bg: '#fce7f3' },
];

export default function ShopByCategory({ onSelectCategory }) {
  return (
    <section className="shop-by-category">
      <div className="section-header">
        <h2 className="section-title">تسوق حسب التصنيف</h2>
        <button className="view-all-btn">
          <span>عرض الكل</span>
          <span>←</span>
        </button>
      </div>
      
      <div className="category-circles">
        {CATEGORIES.map(cat => (
          <button 
            key={cat.id} 
            className="category-circle"
            onClick={() => onSelectCategory(cat.id)}
          >
            <CategoryIcon3D category={cat.id} size="xl" />
            <span className="circle-name">{cat.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
