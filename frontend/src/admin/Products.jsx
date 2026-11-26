import { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { formatPrice } from '../utils/currency';
import { Icon3D } from '../components/Icon3D';
import { apiGet, apiDelete } from '../config/api';

export default function AdminProducts() {
  const { t } = useI18n();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formNotice, setFormNotice] = useState(null);
  const [formData, setFormData] = useState({
    name: '', nameAr: '', sku: '', basePrice: '', salePrice: '',
    stockQuantity: '', categoryId: '', imageUrl: '', unit: 'piece', isActive: true,
  });

  useEffect(() => { fetchProducts(); fetchCategories(); }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet('/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'حدث خطأ أثناء تحميل المنتجات');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await apiGet('/categories');
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setCategories([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Product create/update endpoints are not available in the current backend.
    setFormNotice('إضافة وتعديل المنتجات غير متوفر حاليًا في واجهة البرمجة الحالية');
  };

  const handleDelete = async (id) => {
    if (!confirm(t('admin.deleteConfirm') || 'هل أنت متأكد من الحذف؟')) return;
    setError(null);
    try {
      await apiDelete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError(err?.message || 'تعذر حذف المنتج');
    }
  };

  const openEditModal = (product) => {
    setFormNotice(null);
    setEditingProduct(product);
    setFormData({
      name: product.name, nameAr: product.nameAr || '', sku: product.sku || '',
      basePrice: product.basePrice, salePrice: product.salePrice || '',
      stockQuantity: product.stockQuantity ?? '', categoryId: product.categoryId,
      imageUrl: product.imageUrl || '', unit: product.unit || 'piece', isActive: product.isActive,
    });
    setShowModal(true);
  };

  const openAddModal = () => {
    setFormNotice(null);
    setEditingProduct(null);
    setFormData({ name: '', nameAr: '', sku: '', basePrice: '', salePrice: '', stockQuantity: '', categoryId: '', imageUrl: '', unit: 'piece', isActive: true });
    setShowModal(true);
  };

  const unitOptions = [
    { value: 'piece', label: t('admin.piece') || 'قطعة' },
    { value: 'kg', label: t('admin.kg') || 'كجم' },
    { value: 'liter', label: t('admin.liter') || 'لتر' },
    { value: 'pack', label: t('admin.pack') || 'عبوة' },
  ];

  const getCategoryName = (product) => {
    const cat = categories.find(c => c.id === product.categoryId);
    return cat ? (cat.nameAr || cat.name) : '-';
  };

  return (
    <AdminLayout>
      <div className="admin-products">
        <div className="section-header">
          <h1>{t('admin.products') || 'المنتجات'}</h1>
          <button className="add-btn" onClick={openAddModal}>
            <Icon3D emoji="➕" size="sm" />
            <span>{t('admin.addProduct') || 'إضافة منتج'}</span>
          </button>
        </div>

        {error && (
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <p>{error}</p>
          </div>
        )}

        {loading ? (
          <div className="empty-state">
            <div className="empty-state-icon">⏳</div>
            <h3>جاري تحميل المنتجات...</h3>
          </div>
        ) : (
          <div className="products-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('product.name') || 'المنتج'}</th>
                  <th>{t('product.price') || 'السعر'}</th>
                  <th>{t('admin.category') || 'الفئة'}</th>
                  <th>{t('admin.status') || 'الحالة'}</th>
                  <th>{t('admin.actions') || 'الإجراءات'}</th>
                </tr>
              </thead>
              <tbody>
                {products.length > 0 ? products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <span className="product-emoji">
                          {(product.images?.[0]?.imageUrl || product.imageUrl) ? (
                            <img src={product.images?.[0]?.imageUrl || product.imageUrl} alt={product.nameAr || product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '8px' }} />
                          ) : (
                            <Icon3D emoji="📦" size="lg" />
                          )}
                        </span>
                        <div>
                          <p>{product.nameAr || product.name}</p>
                          <small>{product.name}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="price-cell">
                        <span className="current-price">{formatPrice(product.salePrice || product.basePrice || 0)}</span>
                        {product.salePrice && product.salePrice < product.basePrice && <span className="sale-price">{formatPrice(product.basePrice)}</span>}
                      </div>
                    </td>
                    <td>{getCategoryName(product)}</td>
                    <td>
                      <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                        {product.isActive ? (t('admin.active') || 'نشط') : (t('common.cancel') || 'غير نشط')}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button onClick={() => openEditModal(product)} title={t('common.edit') || 'تعديل'}>
                          <Icon3D emoji="✏️" size="sm" />
                        </button>
                        <button onClick={() => handleDelete(product.id)} title={t('common.delete') || 'حذف'}>
                          <Icon3D emoji="🗑️" size="sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5">
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <Icon3D emoji="📦" size="3xl" />
                        </div>
                        <h3>لا توجد منتجات</h3>
                        <p>أضف منتجات جديدة للبدء</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h2>{editingProduct ? (t('admin.editProduct') || 'تعديل منتج') : (t('admin.addNewProduct') || 'إضافة منتج جديد')}</h2>
              {formNotice && (
                <div className="empty-state" style={{ padding: 'var(--space-4)' }}>
                  <div className="empty-state-icon">⚠️</div>
                  <p>{formNotice}</p>
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('admin.productNameEn') || 'اسم المنتج (إنجليزي)'}</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>{t('admin.productNameAr') || 'اسم المنتج (عربي)'}</label>
                    <input type="text" value={formData.nameAr} onChange={(e) => setFormData({...formData, nameAr: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>SKU</label>
                    <input type="text" value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>{t('admin.category') || 'الفئة'}</label>
                    <select value={formData.categoryId} onChange={(e) => setFormData({...formData, categoryId: e.target.value})} required>
                      <option value="">{t('checkout.selectCity') || 'اختر'}</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.nameAr || cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('admin.basePrice') || 'السعر الأساسي'}</label>
                    <input type="number" step="0.01" value={formData.basePrice} onChange={(e) => setFormData({...formData, basePrice: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>{t('admin.salePrice') || 'سعر البيع'}</label>
                    <input type="number" step="0.01" value={formData.salePrice} onChange={(e) => setFormData({...formData, salePrice: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('admin.stockQuantity') || 'الكمية المتوفرة'}</label>
                    <input type="number" value={formData.stockQuantity} onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>{t('admin.unit') || 'الوحدة'}</label>
                    <select value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})}>
                      {unitOptions.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('admin.imageUrl') || 'رابط الصورة'}</label>
                    <input type="text" value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} />
                  </div>
                  <div className="form-group form-checkboxes">
                    <label>
                      <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({...formData, isActive: e.target.checked})} />
                      {t('admin.active') || 'نشط'}
                    </label>
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>{t('admin.cancel') || 'إلغاء'}</button>
                  <button type="submit" className="save-btn">{editingProduct ? (t('admin.saveChanges') || 'حفظ التغييرات') : (t('admin.add') || 'إضافة')}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
