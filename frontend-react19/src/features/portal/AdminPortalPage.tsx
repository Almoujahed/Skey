import { ArrowRight, BarChart3, LayoutDashboard, Lock, Package, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'

const portalCards = [
  {
    title: 'لوحة التحكم',
    description: 'متابعة الطلبات والإيرادات ومؤشرات المتجر مباشرة.',
    icon: LayoutDashboard,
    href: '/admin',
  },
  {
    title: 'إدارة المنتجات',
    description: 'إضافة وتعديل الأسعار والمخزون والفئات.',
    icon: Package,
    href: '/admin/products',
  },
  {
    title: 'العملاء والطلبات',
    description: 'متابعة العملاء والطلبات وأوضاع الشحن.',
    icon: Users,
    href: '/admin/orders',
  },
  {
    title: 'التقارير',
    description: 'عرض الأداء والتقارير الرئيسية بسرعة.',
    icon: BarChart3,
    href: '/admin/reports',
  },
]

export default function AdminPortalPage() {
  const { user, isAuthenticated } = useAuthStore()

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.15),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#eef2ff_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="overflow-hidden rounded-[28px] border border-white/70 bg-white/90 shadow-[0_20px_80px_rgba(15,23,42,0.10)] backdrop-blur">
          <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:p-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">
                <ShieldCheck className="h-4 w-4" />
                بوابة الإدارة
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  مركز إدارة متكامل للمتجر
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  من هنا يمكنك الوصول إلى لوحة التحكم وإدارة الطلبات والمنتجات والعمليات التشغيلية بشكل موحد ومهني.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={isAuthenticated ? '/admin' : '/admin/login'}
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  {isAuthenticated ? 'فتح لوحة الإدارة' : 'تسجيل الدخول إلى الإدارة'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  العودة إلى المتجر
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">حالة الوصول</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">
                    {isAuthenticated && user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'ضيف'}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <ShieldCheck className="h-7 w-7 text-violet-600" />
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                <div className="flex items-start gap-2">
                  <Lock className="mt-0.5 h-4 w-4" />
                  <span>
                    {isAuthenticated
                      ? 'أنت مسجل الدخول ويمكنك الوصول الفوري إلى لوحة الإدارة.'
                      : 'يحتاج الوصول إلى تسجيل دخول مسؤول أو استخدام الحساب التجريبي.'}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-700">التحويل التلقائي</p>
                <p className="mt-1 text-sm text-slate-500">
                  إذا كان حسابك مسؤولاً، ستتم إعادة توجيهك مباشرة إلى لوحة الإدارة عند الدخول.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {portalCards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.title}
                to={card.href}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-slate-900">{card.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
