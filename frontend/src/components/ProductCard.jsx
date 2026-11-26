import { useI18n } from '../i18n';
import { Link } from 'react-router-dom';
import { formatETB } from '../utils/currency';
import { Icon3D } from './Icon3D';

export default function ProductCard({ product, onAddToCart, cartItem, onUpdateQuantity }) {
  const { t, locale } = useI18n();
  const price = Number(product.basePrice || product.price || 0);
  const originalPrice = Number(product.salePrice || product.originalPrice || 0);
  const discount = originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;
  
  const getProductEmoji = () => {
    if (product.image && product.image.length <= 4) return product.image;
    // Map categories to emojis
    const categoryMap = {
      'vegetables-fruits': '🍎',
      'dairy-breakfast': '🥛',
      'cold-drinks-juices': '🧃',
      'instant-frozen': '🍕',
      'tea-coffee': '☕',
      'bakery-biscuits': '🍞',
      'sweet-tooth': '🍫',
      'atta-rice-dal': '🌾',
      'dry-fruits-masala': '🌶️',
      'sauces-spreads': '🥫',
      'meat-fish': '🍗',
      'organic-premium': '🌿',
      'baby-care': '🍼',
      'pharma-wellness': '💊',
      'cleaning': '🧹',
      'personal-care': '🧴',
      'pet-care': '🐾',
      'beauty': '💄',
      'kitchen-dining': '🍽️',
      'fashion': '👗',
      'electronics': '🔌',
      'stationery': '✏️',
      'books': '📚',
      'toys-games': '🎮',
      'gifts-cards': '🎁',
    };
    return categoryMap[product.category?.slug] || '📦';
  };
  
  const getUnitLabel = () => {
    const unit = product.unit || 'piece';
    const unitMap = {
      'piece': t('product.piece') || 'قطعة',
      'kg': t('product.kg') || 'كجم',
      'gram': t('product.gram') || 'جرام',
      'liter': t('product.liter') || 'لتر',
      'pack': t('product.pack') || 'عبوة',
      'box': t('product.box') || 'صندوق',
      'bottle': t('product.bottle') || 'زجاجة',
    };
    return unitMap[unit] || unit;
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      {discount > 0 && (
        <div className="discount-badge">-{discount}%</div>
      )}
      <div className="product-image">
        {(() => {
          const img = product.images?.[0]?.imageUrl || product.imageUrl;
          return img ? (
            <img
              src={img}
              alt={product.nameAr || product.name}
              loading="lazy"
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          ) : (
            <div className="product-image-emoji">
              <Icon3D emoji={getProductEmoji()} size="4xl" />
            </div>
          );
        })()}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-unit">{getUnitLabel()}</p>
      </div>
      </Link>
      <div className="product-info">
        <div className="product-price-row">
          <div className="product-price">
            <span className="current-price">{formatETB(price, locale)}</span>
            {originalPrice > price && (
              <span className="original-price">{formatETB(originalPrice, locale)}</span>
            )}
          </div>
          
          {cartItem ? (
            <div className="quantity-controls">
              <button 
                className="quantity-btn"
                onClick={() => onUpdateQuantity(product.id, -1)}
              >
                −
              </button>
              <span className="quantity-value">{cartItem.quantity}</span>
              <button 
                className="quantity-btn"
                onClick={() => onUpdateQuantity(product.id, 1)}
              >
                +
              </button>
            </div>
          ) : (
            <button className="add-to-cart-btn" onClick={() => onAddToCart(product)} title={t('product.addToCart') || 'أضف للسلة'}>
              +
            </button>
          )}
        </div>
      </div>
    </div>
  );}
