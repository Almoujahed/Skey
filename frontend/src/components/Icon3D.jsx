import React from 'react';

/* ============================================
   Skey Store - 3D Icon System
   Premium PBR-style icons with soft shadows
   ============================================ */

const iconStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.15)) drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
};

const sizeMap = {
  sm: '1.25rem',
  md: '1.5rem', 
  lg: '2rem',
  xl: '2.5rem',
  '2xl': '3rem',
  '3xl': '4rem',
  '4xl': '5rem',
};

export function Icon3D({ emoji, size = 'md', className = '' }) {
  const fontSize = sizeMap[size] || sizeMap.md;
  
  return (
    <span 
      className={`icon-3d ${className}`}
      style={{
        ...iconStyles,
        fontSize,
        lineHeight: 1,
      }}
    >
      {emoji}
    </span>
  );
}

export function Icon3DBox({ emoji, size = 'lg', bg = true, className = '' }) {
  const fontSize = sizeMap[size] || sizeMap.lg;
  
  return (
    <div 
      className={`icon-3d-box ${className}`}
      style={{
        width: `calc(${fontSize} * 2)`,
        height: `calc(${fontSize} * 2)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: bg ? 'rgba(255,255,255,0.06)' : 'transparent',
        borderRadius: '12px',
        border: bg ? '1px solid rgba(255,255,255,0.1)' : 'none',
      }}
    >
      <Icon3D emoji={emoji} size={size} />
    </div>
  );
}

/* Category Icons - 3D style with category-specific backgrounds */
export const categoryIcons = {
  'vegetables-fruits': { emoji: '🥬', bg: '#dcfce7', color: '#16a34a' },
  'dairy-breakfast': { emoji: '🥛', bg: '#fef3c7', color: '#d97706' },
  'cold-drinks-juices': { emoji: '🧃', bg: '#dbeafe', color: '#2563eb' },
  'instant-frozen': { emoji: '🍕', bg: '#fee2e2', color: '#dc2626' },
  'tea-coffee': { emoji: '☕', bg: '#fef3c7', color: '#92400e' },
  'bakery-biscuits': { emoji: '🍞', bg: '#ffedd5', color: '#ea580c' },
  'sweet-tooth': { emoji: '🍫', bg: '#fce7f3', color: '#db2777' },
  'atta-rice-dal': { emoji: '🌾', bg: '#fef9c3', color: '#a16207' },
  'dry-fruits-masala': { emoji: '🌶️', bg: '#fee2e2', color: '#dc2626' },
  'sauces-spreads': { emoji: '🥫', bg: '#ffedd5', color: '#c2410c' },
  'meat-fish': { emoji: '🍗', bg: '#fee2e2', color: '#dc2626' },
  'organic-premium': { emoji: '🌿', bg: '#dcfce7', color: '#15803d' },
  'baby-care': { emoji: '🍼', bg: '#e0f2fe', color: '#0284c7' },
  'pharma-wellness': { emoji: '💊', bg: '#dbeafe', color: '#2563eb' },
  'cleaning': { emoji: '🧹', bg: '#d1fae5', color: '#059669' },
  'personal-care': { emoji: '🧴', bg: '#fce7f3', color: '#db2777' },
  'pet-care': { emoji: '🐾', bg: '#ffedd5', color: '#9a3412' },
  'beauty': { emoji: '💄', bg: '#fce7f3', color: '#be185d' },
  'kitchen-dining': { emoji: '🍽️', bg: '#f3e8ff', color: '#7c3aed' },
  'fashion': { emoji: '👗', bg: '#fce7f3', color: '#be185d' },
  'electronics': { emoji: '🔌', bg: '#dbeafe', color: '#1d4ed8' },
  'stationery': { emoji: '✏️', bg: '#fef3c7', color: '#a16207' },
  'books': { emoji: '📚', bg: '#dbeafe', color: '#1e40af' },
  'toys-games': { emoji: '🎮', bg: '#f3e8ff', color: '#7c3aed' },
  'gifts-cards': { emoji: '🎁', bg: '#fce7f3', color: '#db2777' },
};

export function CategoryIcon3D({ category, size = 'xl' }) {
  const config = categoryIcons[category] || { emoji: '📦', bg: '#f1f5f9', color: '#64748b' };
  const fontSize = sizeMap[size] || sizeMap.xl;
  
  return (
    <div
      style={{
        width: `calc(${fontSize} * 2.2)`,
        height: `calc(${fontSize} * 2.2)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: config.bg,
        borderRadius: '50%',
        border: `2px solid ${config.bg}`,
        boxShadow: `0 4px 12px ${config.color}20, 0 2px 4px rgba(0,0,0,0.1)`,
        transition: 'all 0.3s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px) scale(1.05)';
        e.currentTarget.style.boxShadow = `0 8px 24px ${config.color}30, 0 4px 8px rgba(0,0,0,0.15)`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = `0 4px 12px ${config.color}20, 0 2px 4px rgba(0,0,0,0.1)`;
      }}
    >
      <Icon3D emoji={config.emoji} size={size} />
    </div>
  );
}

/* Product Icons - Large 3D style for product cards */
export function ProductIcon3D({ emoji, size = '4xl' }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <Icon3D emoji={emoji} size={size} />
    </div>
  );
}

/* Admin Icons - Dark theme optimized */
export function AdminIcon3D({ emoji, size = 'lg', active = false }) {
  const fontSize = sizeMap[size] || sizeMap.lg;
  
  return (
    <div
      style={{
        width: `calc(${fontSize} * 1.8)`,
        height: `calc(${fontSize} * 1.8)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: active ? 'rgba(249, 115, 22, 0.15)' : 'rgba(255, 255, 255, 0.06)',
        borderRadius: '12px',
        border: active ? '1px solid rgba(249, 115, 22, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
        transition: 'all 0.2s ease',
      }}
    >
      <Icon3D 
        emoji={emoji} 
        size={size} 
        style={{
          filter: active 
            ? 'drop-shadow(0 2px 4px rgba(249,115,22,0.3))' 
            : 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
        }}
      />
    </div>
  );
}

/* Stat Card Icons */
export function StatIcon3D({ emoji, color = '#f97316' }) {
  return (
    <div
      style={{
        width: '48px',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `${color}15`,
        borderRadius: '12px',
        border: `1px solid ${color}20`,
      }}
    >
      <Icon3D emoji={emoji} size="lg" />
    </div>
  );
}

export default Icon3D;
