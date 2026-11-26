import { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { Icon3D } from '../components/Icon3D';
import { apiGet } from '../config/api';

export default function AdminUsers() {
  const { t } = useI18n();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet('/admin/customers');
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'حدث خطأ أثناء تحميل المستخدمين');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-users">
        <div className="section-header">
          <h1>{t('admin.users') || 'المستخدمين'}</h1>
        </div>

        <div className="empty-state" style={{ padding: 'var(--space-4)' }}>
          <div className="empty-state-icon">ℹ️</div>
          <p>تعديل بيانات العملاء غير متوفر حاليًا في واجهة البرمجة الحالية — العرض فقط للقراءة</p>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="empty-state-icon">⏳</div>
            <h3>جاري تحميل المستخدمين...</h3>
          </div>
        ) : error ? (
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <h3>تعذر تحميل المستخدمين</h3>
            <p>{error}</p>
          </div>
        ) : (
          <div className="users-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.customer') || 'العميل'}</th>
                  <th>Email</th>
                  <th>{t('checkout.phone') || 'الهاتف'}</th>
                  <th>{t('admin.date') || 'التاريخ'}</th>
                  <th>{t('order.status') || 'الحالة'}</th>
                  <th>{t('admin.actions') || 'الإجراءات'}</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar">
                          <Icon3D emoji={user.firstName?.[0] || '👤'} size="md" />
                        </div>
                        <div><p>{user.firstName} {user.lastName}</p></div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.phone || '-'}</td>
                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-ET') : '-'}</td>
                    <td>
                      <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                        {user.isActive ? (t('admin.active') || 'نشط') : (t('common.cancel') || 'غير نشط')}
                      </span>
                    </td>
                    <td>
                      <button className="toggle-btn" disabled title="تعديل العملاء غير متوفر حاليًا">
                        {user.isActive ? (t('admin.disable') || 'تعطيل') : (t('admin.enable') || 'تفعيل')}
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6">
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <Icon3D emoji="👥" size="3xl" />
                        </div>
                        <h3>لا يوجد مستخدمين</h3>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
