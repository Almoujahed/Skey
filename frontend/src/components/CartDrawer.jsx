import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { formatETB } from '../utils/currency';

export default function CartDrawer({ isOpen, onClose, cart, onRemove, onUpdateQuantity, subtotal, deliveryFee, total }) {
  const { t, locale } = useI18n();

  if (!isOpen) return null;

  const isFreeDelivery = deliveryFee === 0;

  return (
    <>
      <div className="cart-overlay" onClick={onClose} />
      <div className="cart-drawer">
        <div className="cart-header">
          <h2>{t('cart.title')}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <span className="empty-icon">🛒</span>
            <p>{t('cart.empty')}</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-info">
                    <span className="cart-item-emoji">{item.image || '📦'}</span>
                    <div className="cart-item-details">
                      <span className="cart-item-name">{item.name}</span>
                      <span className="cart-item-price">{formatETB((item.basePrice || item.price || 0), locale)}</span>
                    </div>
                  </div>
                  <div className="cart-item-actions">
                    <div className="quantity-controls">
                      <button 
                        className="qty-btn"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button 
                        className="qty-btn"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button 
                      className="remove-btn"
                      onClick={() => onRemove(item.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-summary">
                <div className="summary-row">
                  <span>{t('cart.subtotal')}</span>
                  <span>{formatETB(subtotal, locale)}</span>
                </div>
                <div className="summary-row">
                  <span>{t('cart.delivery')}</span>
                  <span className={isFreeDelivery ? 'free-delivery' : ''}>
                    {isFreeDelivery ? t('cart.freeDelivery') : formatETB(deliveryFee, locale)}
                  </span>
                </div>
                <div className="summary-row total">
                  <span>{t('cart.total')}</span>
                  <span>{formatETB(total, locale)}</span>
                </div>
              </div>
              <Link to="/checkout" className="checkout-btn" onClick={onClose}>
                {t('cart.checkout')}
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
