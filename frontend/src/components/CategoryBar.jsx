export default function CategoryBar({ categories, selected, onSelect }) {
  return (
    <div className="category-bar">
      <div className="category-list">
        {categories.map(category => (
          <button
            key={category.id}
            className={`category-item ${selected === category.id ? 'active' : ''}`}
            onClick={() => onSelect(category.id)}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-name">{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
