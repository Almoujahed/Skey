import AdminLayout from './AdminLayout';
import { useI18n } from '../i18n';
import { Icon3D } from '../components/Icon3D';

export default function AdminAI() {
  const { t } = useI18n();

  return (
    <AdminLayout>
      <div className="admin-ai">
        <div className="section-header"><h1>{t('admin.ai') || 'الذكاء الاصطناعي'}</h1></div>

        <div className="empty-state">
          <div className="empty-state-icon">
            <Icon3D emoji="🤖" size="3xl" />
          </div>
          <h3>وحدة الذكاء الاصطناعي غير متوفرة حالياً في واجهة البرمجة الحالية</h3>
          <p>نقاط نهاية النماذج والإحصائيات والتدريب غير متوفرة في هذا الإصدار من الواجهة الخلفية.</p>
        </div>
      </div>
    </AdminLayout>
  );
}
