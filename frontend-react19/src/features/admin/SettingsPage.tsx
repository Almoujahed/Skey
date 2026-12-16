import { useState } from 'react';
import {
  Store,
  Truck,
  CreditCard,
  Bell,
  Shield,
  Palette,
  Save,
  Check,
} from 'lucide-react';

interface SettingSection {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
}

const sections: SettingSection[] = [
  { id: 'general', title: 'عام', icon: Store, description: 'إعدادات المتجر الأساسية' },
  { id: 'delivery', title: 'التوصيل', icon: Truck, description: 'إعدادات التوصيل والشحن' },
  { id: 'payment', title: 'الدفع', icon: CreditCard, description: 'طرق الدفع والعملة' },
  { id: 'notifications', title: 'الإشعارات', icon: Bell, description: 'إعدادات الإشعارات والبريد' },
  { id: 'security', title: 'الأمان', icon: Shield, description: 'الأمان وكلمة المرور' },
  { id: 'appearance', title: 'المظهر', icon: Palette, description: 'الألوان والشعار' },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('general');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الإعدادات</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة إعدادات المتجر والنظام</p>
        </div>
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'تم الحفظ!' : 'حفظ التغييرات'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-right transition-colors ${
                  activeSection === section.id
                    ? 'bg-yellow-50 text-yellow-700 border-r-4 border-yellow-400'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <section.icon className={`w-5 h-5 ${activeSection === section.id ? 'text-yellow-600' : 'text-gray-400'}`} />
                <div className="flex-1">
                  <p className="font-medium text-sm">{section.title}</p>
                  <p className="text-xs text-gray-400">{section.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            {activeSection === 'general' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">إعدادات المتجر العامة</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم المتجر</label>
                    <input type="text" defaultValue="SKEY STORE" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                    <input type="email" defaultValue="info@skeystore.et" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                    <input type="tel" defaultValue="+251 911 234 567" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                    <input type="text" defaultValue="أديس أبابا، إثيوبيا" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">وصف المتجر</label>
                    <textarea rows={3} defaultValue="متجر إلكتروني للبقالة والمنتجات اليومية في إثيوبيا" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'delivery' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">إعدادات التوصيل</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">التوصيل السريع</p>
                      <p className="text-sm text-gray-500">توصيل خلال 30-60 دقيقة</p>
                    </div>
                    <div className="w-12 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">التوصيل المجاني</p>
                      <p className="text-sm text-gray-500">مجاني للطلبات فوق 200 بير</p>
                    </div>
                    <div className="w-12 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رسوم التوصيل الأساسية</label>
                    <input type="number" defaultValue="25" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                    <p className="text-xs text-gray-500 mt-1">بير</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الحد الأدنى للطلب</label>
                    <input type="number" defaultValue="50" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                    <p className="text-xs text-gray-500 mt-1">بير</p>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'payment' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">إعدادات الدفع</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-xl">📱</div>
                      <div>
                        <p className="font-medium text-gray-900">Telebirr</p>
                        <p className="text-sm text-gray-500">الدفع عبر محفظة Telebirr</p>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-xl">🏦</div>
                      <div>
                        <p className="font-medium text-gray-900">CBE Birr</p>
                        <p className="text-sm text-gray-500">الدفع عبر بنك التجارة</p>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-xl">💵</div>
                      <div>
                        <p className="font-medium text-gray-900">الدفع النقدي</p>
                        <p className="text-sm text-gray-500">الدفع عند الاستلام</p>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">العملة</label>
                    <select className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                      <option value="ETB">بير إثيوبي (ETB)</option>
                      <option value="USD">دولار أمريكي (USD)</option>
                      <option value="EUR">يورو (EUR)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">إعدادات الإشعارات</h3>
                <div className="space-y-4">
                  {[
                    { label: 'إشعارات الطلبات الجديدة', desc: 'إرسال إشعار عند وصول طلب جديد', checked: true },
                    { label: 'إشعارات المخزون المنخفض', desc: 'إشعار عند وصول منتج للحد الأدنى', checked: true },
                    { label: 'إشعارات التسجيل', desc: 'إشعار عند تسجيل عميل جديد', checked: false },
                    { label: 'تقارير يومية', desc: 'إرسال ملخص يومي عبر البريد', checked: true },
                    { label: 'إشعارات الدعم', desc: 'إشعار عند وصول تذكرة دعم جديدة', checked: true },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                      <div className={`w-12 h-6 rounded-full relative cursor-pointer ${item.checked ? 'bg-yellow-400' : 'bg-gray-300'}`}>
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${item.checked ? 'left-0.5' : 'right-0.5'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'security' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">الأمان</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">التحقق بخطوتين</p>
                      <p className="text-sm text-gray-500">تفعيل 2FA للحسابات الإدارية</p>
                    </div>
                    <div className="w-12 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">تسجيل الدخول الآمن</p>
                      <p className="text-sm text-gray-500">تسجيل الدخول عبر البريد فقط</p>
                    </div>
                    <div className="w-12 h-6 bg-gray-300 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5 shadow-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الحالية</label>
                    <input type="password" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الجديدة</label>
                    <input type="password" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'appearance' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">المظهر</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">لون العلامة التجارية</label>
                    <div className="flex gap-3">
                      {['#eab308', '#22c55e', '#3b82f6', '#ef4444', '#8b5cf6', '#f97316'].map(color => (
                        <button
                          key={color}
                          className={`w-10 h-10 rounded-lg border-2 transition-all ${color === '#eab308' ? 'border-gray-900 scale-110' : 'border-transparent hover:scale-105'}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اللغة الافتراضية</label>
                    <select className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                      <option value="am">አማርኛ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المنطقة الزمنية</label>
                    <select className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                      <option value="Africa/Addis_Ababa">أديس أبابا (EAT)</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
