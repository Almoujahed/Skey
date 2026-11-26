import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Cart({ cart, updateQuantity, removeFromCart, cartTotal }) {
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <span className="empty-icon">🛒</span>
          <h2>عربة التسوق فارغة</h2>
          <p>ابدأ التسوق واكتشف منتجاتنا المميزة</p>
          <Link to="/" className="continue-shopping-btn">مواصلة التسوق</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <Link to="/" className="back-btn">← العودة للتسوق</Link>
        <h1>عربة التسوق ({cart.length})</h1>
      </div>

      <div className="cart-content">
        <div className="cart-items-list">
          {cart.map(item => (
            <div key={item.id} className="cart-item-row">
              <div className="cart-item-image">
                <span className="item-emoji">{item.image || '📦'}</span>
              </div>
              <div className="cart-item-details">
                <h3>{item.nameAr || item.name}</h3>
                <p className="item-price">{Number(item.price || 0).toFixed(2)} ر.س / {item.unit || 'قطعة'}</p>
              </div>
              <div className="cart-item-actions">
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                </div>
                <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                  🗑️
                </button>
              </div>
              <div className="cart-item-total">
                {(Number(item.price || 0) * item.quantity).toFixed(2)} ر.س
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>ملخص الطلب</h3>
          <div className="summary-row">
            <span>المجموع الفرعي</span>
            <span>{cartTotal.toFixed(2)} ر.س</span>
          </div>
          <div className="summary-row">
            <span>رسوم التوصيل</span>
            <span className="free-delivery">مجاني</span>
          </div>
          <div className="summary-row total">
            <span>الإجمالي</span>
            <span>{cartTotal.toFixed(2)} ر.س</span>
          </div>
          <button 
            className="checkout-btn"
            onClick={() => navigate('/checkout')}
          >
            إتمام الطلب
          </button>
        </div>
      </div>
    </div>
  );
}
