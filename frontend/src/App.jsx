import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider, useI18n } from './i18n';
import { formatETB, getDeliveryFee } from './utils/currency';
import { apiGet } from './config/api';
import Header from './components/Header';
import DashboardMenu from './components/DashboardMenu';
import HeroBanner from './components/HeroBanner';
import FeatureBar from './components/FeatureBar';
import ShopByCategory from './components/ShopByCategory';
import BlinkitPlus from './components/BlinkitPlus';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import InstallPrompt from './components/InstallPrompt';
import LocationPicker from './components/LocationPicker';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import TrackOrder from './pages/TrackOrder';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './admin/Dashboard';
import AdminProducts from './admin/Products';
import AdminOrders from './admin/Orders';
import AdminUsers from './admin/Users';
import AdminAnalytics from './admin/Analytics';
import AdminWarehouse from './admin/Warehouse';
import AdminDelivery from './admin/Delivery';
import AdminAI from './admin/AI';
import IconShowcasePage from './pages/IconShowcasePage';
import Plus from './pages/Plus';
import './App.css';
import './admin.css';

function readSavedUser() {
  try {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

// Mirrors the backend requireAdmin rule (roles 'admin' and 'super_admin').
// The backend remains the real authorization authority; this guard only keeps
// anonymous/non-admin users out of the admin UI shell.
function RequireAdmin({ user, children }) {
  if (!user || !localStorage.getItem('token')) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin' && user.role !== 'super_admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppContent() {
  const { t, locale } = useI18n();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const clearCart = () => setCart([]);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(readSavedUser);
  const [loading, setLoading] = useState(true);
  const [homeError, setHomeError] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [productsData, categoriesData] = await Promise.all([
          apiGet('/products'),
          apiGet('/categories'),
        ]);
        setProducts(Array.isArray(productsData) ? productsData : []);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      } catch (err) {
        console.error('Error fetching home data:', err);
        setHomeError(err?.message || 'تعذر تحميل بيانات المتجر. حاول مرة أخرى لاحقًا.');
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, basePrice: Number(product.basePrice || product.price || 0), price: Number(product.basePrice || product.price || 0), quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.basePrice || item.price || 0) * item.quantity, 0);
  const deliveryFee = getDeliveryFee(cartSubtotal);
  const cartTotal = cartSubtotal + deliveryFee;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const categorySlugById = new Map(categories.map(c => [c.id, c.slug]));
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || categorySlugById.get(product.categoryId) === selectedCategory;
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.nameAr?.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const displayCategories = categories.map(c => ({
    id: c.slug,
    name: locale === 'ar' ? (c.nameAr || c.name) : c.name,
    icon: c.icon || '📦'
  }));

  if (loading) return <div className="loading-screen">{t('common.loading')}</div>;

  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* Admin Routes (each admin page renders its own AdminLayout) */}
          <Route path="/admin" element={<RequireAdmin user={user}><AdminDashboard /></RequireAdmin>} />
          <Route path="/admin/products" element={<RequireAdmin user={user}><AdminProducts /></RequireAdmin>} />
          <Route path="/admin/orders" element={<RequireAdmin user={user}><AdminOrders /></RequireAdmin>} />
          <Route path="/admin/users" element={<RequireAdmin user={user}><AdminUsers /></RequireAdmin>} />
          <Route path="/admin/analytics" element={<RequireAdmin user={user}><AdminAnalytics /></RequireAdmin>} />
          <Route path="/admin/warehouse" element={<RequireAdmin user={user}><AdminWarehouse /></RequireAdmin>} />
          <Route path="/admin/delivery" element={<RequireAdmin user={user}><AdminDelivery /></RequireAdmin>} />
          <Route path="/admin/ai" element={<RequireAdmin user={user}><AdminAI /></RequireAdmin>} />
          
          {/* Customer Routes */}
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="/product/:id" element={<ProductDetail addToCart={addToCart} cart={cart} updateQuantity={updateQuantity} />} />
          <Route path="/cart" element={<Cart cart={cart} updateQuantity={updateQuantity} removeFromCart={removeFromCart} cartSubtotal={cartSubtotal} deliveryFee={deliveryFee} cartTotal={cartTotal} />} />
          <Route path="/checkout" element={<Checkout cart={cart} cartSubtotal={cartSubtotal} deliveryFee={deliveryFee} cartTotal={cartTotal} user={user} clearCart={clearCart} />} />
          <Route path="/orders" element={<Orders user={user} />} />
          <Route path="/track/:orderId" element={<TrackOrder />} />
          <Route path="/plus" element={<Plus />} />
          <Route path="/profile" element={<Profile user={user} setUser={setUser} />} />
          <Route path="/icons" element={<IconShowcasePage />} />
          
          {/* Home Route */}
          <Route path="/" element={
            <>
              <Header 
                cartCount={cartCount} 
                onCartClick={() => setIsCartOpen(true)}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                user={user}
                onLocationClick={() => setShowLocationPicker(true)}
              />
              
              <div className="main-layout">
                <DashboardMenu 
                  selectedCategory={selectedCategory}
                  onSelect={setSelectedCategory}
                />
                
                <main className="main-content-area">
                  <HeroBanner />
                  
                  <FeatureBar />
                  
                  <div className="content-with-plus">
                    <BlinkitPlus />
                    <ShopByCategory onSelectCategory={setSelectedCategory} />
                  </div>
                  
                  <div className="delivery-banner">
                    <span className="delivery-icon">⚡</span>
                    <span>{t('app.delivery')}</span>
                  </div>

                  <section className="products-section" id="products">
                    <h2 className="section-title">
                      {selectedCategory === 'all' ? t('categories.all') : displayCategories.find(c => c.id === selectedCategory)?.name || t('categories.all')}
                    </h2>
                    {homeError && (
                      <div className="home-error-banner" role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: '12px 16px', borderRadius: '8px', margin: '0 0 16px', textAlign: 'center' }}>
                        {homeError}
                      </div>
                    )}
                    {filteredProducts.length === 0 ? (
                      <div className="products-empty-state" style={{ textAlign: 'center', padding: '48px 16px', color: '#666' }}>
                        <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>📦</span>
                        <p>{homeError ? 'تعذر تحميل المنتجات حاليًا' : 'لا توجد منتجات متاحة في هذا القسم حاليًا'}</p>
                      </div>
                    ) : (
                      <div className="products-grid">
                        {filteredProducts.map(product => (
                          <ProductCard 
                            key={product.id} 
                            product={product}
                            onAddToCart={addToCart}
                            cartItem={cart.find(item => item.id === product.id)}
                            onUpdateQuantity={updateQuantity}
                          />
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Footer */}
                  <footer className="app-footer">
                    <div className="footer-grid">
                      <div className="footer-section">
                        <div className="footer-brand">
                          <div className="logo-icon">🛒</div>
                          <span className="logo-text">Skey Store</span>
                        </div>
                        <p className="footer-description">
                          {t('footer.aboutText')}
                        </p>
                      </div>
                      <div className="footer-section">
                        <h3>{t('footer.categories')}</h3>
                        <a href="#">{t('categories.vegetables')}</a>
                        <a href="#">{t('categories.dairy')}</a>
                        <a href="#">{t('categories.drinks')}</a>
                        <a href="#">{t('categories.personal')}</a>
                      </div>
                      <div className="footer-section">
                        <h3>{t('footer.support')}</h3>
                        <a href="#">{t('footer.helpCenter')}</a>
                        <a href="#">{t('footer.terms')}</a>
                        <a href="#">{t('footer.privacy')}</a>
                        <a href="#">{t('footer.contact')}</a>
                      </div>
                      <div className="footer-section">
                        <h3>{t('footer.company')}</h3>
                        <a href="#">{t('footer.about')}</a>
                        <a href="#">{t('footer.careers')}</a>
                        <a href="#">{t('footer.partners')}</a>
                        <a href="#">{t('footer.blog')}</a>
                      </div>
                    </div>
                    <div className="footer-bottom">
                      {t('footer.copyright', { year: 2026 })}
                    </div>
                  </footer>
                </main>
              </div>

              <CartDrawer 
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                onRemove={removeFromCart}
                onUpdateQuantity={updateQuantity}
                subtotal={cartSubtotal}
                deliveryFee={deliveryFee}
                total={cartTotal}
              />
              <InstallPrompt />
              {showLocationPicker && <LocationPicker onClose={() => setShowLocationPicker(false)} />}
            </>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}

export default App;
