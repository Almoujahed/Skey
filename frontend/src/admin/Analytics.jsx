import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { Icon3D } from '../components/Icon3D';

export default function AdminAnalytics() {
  const { t } = useI18n();

  return (
    <AdminLayout>
      <div className="admin-analytics">
        <div className="section-header">
          <h1>{t('admin.analytics') || 'التحليلات'}</h1>
        </div>

        <div className="analytics-grid">
          <div className="analytics-card">
            <div className="empty-state">
              <div className="empty-state-icon">
                <Icon3D emoji="📊" size="3xl" />
              </div>
              <h3>واجهة برمجة التحليلات غير متوفرة حاليًا</h3>
              <p>واجهات بيانات التحليلات (مخطط المبيعات، أفضل المنتجات، تحليلات المستخدمين) غير متوفرة في النظام الخلفي الحالي.</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
