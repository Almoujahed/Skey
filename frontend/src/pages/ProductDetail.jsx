import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGet } from '../config/api';

export default function ProductDetail({ addToCart, cart, updateQuantity }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiGet(`/products/${id}/details`);
        setProduct(data);
      } catch (err) {
        setError(err?.message || 'تعذر تحميل المنتج. حاول مرة أخرى لاحقًا.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="loading-screen">جاري التحميل...</div>;
  if (error) return <div className="error-screen">{error}</div>;
  if (!product) return <div className="error-screen">المنتج غير موجود</div>;

  const currentPrice = Number(product.basePrice ?? product.price ?? 0);
  const originalPrice = Number(product.salePrice ?? product.originalPrice ?? 0);
  const discount = originalPrice > currentPrice ? Math.round((1 - currentPrice / originalPrice) * 100) : 0;

  return (
    <div className="product-detail-page">
      <div className="product-detail-header">
        <Link to="/" className="back-btn">← العودة</Link>
      </div>

      <div className="product-detail-content">
        <div className="product-detail-image">
          {(() => {
            const img = product.images?.[0]?.imageUrl || product.imageUrl;
            return img ? (
              <img
                src={img}
                alt={product.nameAr || product.name}
                style={{ maxWidth: '100%', maxHeight: '280px', objectFit: 'contain' }}
              />
            ) : (
              <span className="product-emoji-large">📦</span>
            );
          })()}
          {discount > 0 && <div className="discount-badge-large">-{discount}%</div>}
        </div>

        <div className="product-detail-info">
          <h1>{product.nameAr || product.name}</h1>
          <p className="product-detail-category">{product.category?.nameAr || product.category?.name}</p>

          <div className="product-detail-price">
            <span className="current-price-large">{currentPrice.toFixed(2)} ر.س</span>
            {originalPrice > currentPrice && (
              <span className="original-price-large">{originalPrice.toFixed(2)} ر.س</span>
            )}
          </div>

          <p className="product-detail-description">{product.descriptionAr || product.description}</p>

          <div className="product-detail-meta">
            <div className="meta-item">
              <span className="meta-label">الوحدة:</span>
              <span>{product.unit || '1 قطعة'}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">المخزون:</span>
              <span>{product.stockQuantity ?? 'غير متوفر'}</span>
            </div>
            {product.isOrganic && (
              <div className="meta-item organic">
                <span>🌿 منتج عضوي</span>
              </div>
            )}
          </div>

          <div className="quantity-selector">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
            <span>{quantity}</span>
            <button onClick={() => setQuantity(quantity + 1)}>+</button>
          </div>

          <button
            className="add-to-cart-btn-large"
            onClick={() => addToCart({ ...product, quantity })}
          >
            أضف إلى العربة - {(currentPrice * quantity).toFixed(2)} ر.س
          </button>
        </div>
      </div>

      <section className="related-products-section">
        <h2 className="related-section-title">🎯 منتجات مشابهة</h2>
        <p style={{ textAlign: 'center', color: '#666', padding: '16px' }}>
          هذه الميزة غير متوفرة حاليًا
        </p>
      </section>
    </div>
  );
}
