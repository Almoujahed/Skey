import { useCallback, useEffect, useState } from 'react'
import { Plus, Search, Edit2, Loader2, Ticket, Percent, Tag, Power, History } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  AdminCoupon,
  CouponRedemptionRecord,
  ExchangeRateRecord,
  createAdminCoupon,
  listAdminCoupons,
  listCouponRedemptions,
  listExchangeRates,
  updateAdminCoupon,
  upsertExchangeRate,
} from '../../lib/couponApi'

interface CouponFormState {
  code: string
  name: string
  discountType: 'percentage' | 'fixed_amount'
  discountValue: string
  minOrderAmount: string
  thresholdCurrency: string
  maxDiscountAmount: string
  maxUses: string
  maxUsesPerUser: string
  startsAt: string
  expiresAt: string
  isActive: boolean
  freeDelivery: boolean
  isFirstOrderOnly: boolean
  isStackable: boolean
  eligibleProductIds: string
  eligibleCategoryIds: string
  eligibleCustomerIds: string
}

const toDateInput = (value?: string) => (value ? new Date(value).toISOString().slice(0, 10) : '')
const defaultExpiry = () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
const emptyForm = (): CouponFormState => ({
  code: '',
  name: '',
  discountType: 'percentage',
  discountValue: '10',
  minOrderAmount: '200',
  thresholdCurrency: 'USD',
  maxDiscountAmount: '',
  maxUses: '',
  maxUsesPerUser: '',
  startsAt: '',
  expiresAt: defaultExpiry(),
  isActive: true,
  freeDelivery: false,
  isFirstOrderOnly: false,
  isStackable: false,
  eligibleProductIds: '',
  eligibleCategoryIds: '',
  eligibleCustomerIds: '',
})

const errorText = (error: any) =>
  error?.response?.data?.error?.message || error?.response?.data?.message || error?.message || 'Operation failed'

const listFromText = (value: string) => value.split(',').map((entry) => entry.trim()).filter(Boolean)

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([])
  const [rates, setRates] = useState<ExchangeRateRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<AdminCoupon | null>(null)
  const [form, setForm] = useState<CouponFormState>(emptyForm())
  const [rateForm, setRateForm] = useState({ baseCurrency: 'YER', quoteCurrency: 'USD', rate: '' })
  const [historyCoupon, setHistoryCoupon] = useState<AdminCoupon | null>(null)
  const [historyRows, setHistoryRows] = useState<CouponRedemptionRecord[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const openHistory = async (coupon: AdminCoupon) => {
    setHistoryCoupon(coupon)
    setHistoryLoading(true)
    try {
      setHistoryRows(await listCouponRedemptions(coupon.id))
    } catch (error) {
      toast.error(errorText(error))
    } finally {
      setHistoryLoading(false)
    }
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [couponRows, rateRows] = await Promise.all([listAdminCoupons(), listExchangeRates()])
      setCoupons(couponRows)
      setRates(rateRows)
    } catch (error) {
      toast.error(errorText(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setShowForm(true)
  }

  const openEdit = (coupon: AdminCoupon) => {
    setEditing(coupon)
    setForm({
      code: coupon.code,
      name: coupon.name,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderAmount: coupon.minOrderAmount === undefined || coupon.minOrderAmount === null ? '' : String(coupon.minOrderAmount),
      thresholdCurrency: coupon.thresholdCurrency || 'YER',
      maxDiscountAmount: coupon.maxDiscountAmount === undefined || coupon.maxDiscountAmount === null ? '' : String(coupon.maxDiscountAmount),
      maxUses: coupon.maxUses === undefined || coupon.maxUses === null ? '' : String(coupon.maxUses),
      maxUsesPerUser: coupon.maxUsesPerUser === undefined || coupon.maxUsesPerUser === null ? '' : String(coupon.maxUsesPerUser),
      startsAt: toDateInput(coupon.startsAt),
      expiresAt: toDateInput(coupon.expiresAt),
      isActive: coupon.isActive,
      freeDelivery: coupon.freeDelivery,
      isFirstOrderOnly: coupon.isFirstOrderOnly,
      isStackable: coupon.isStackable,
      eligibleProductIds: (coupon.eligibleProductIds || []).join(', '),
      eligibleCategoryIds: (coupon.eligibleCategoryIds || []).join(', '),
      eligibleCustomerIds: (coupon.eligibleCustomerIds || []).join(', '),
    })
    setShowForm(true)
  }

  const saveCoupon = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = {
        code: form.code,
        name: form.name || form.code,
        discountType: form.discountType,
        discountValue: Number(form.discountValue || 0),
        minOrderAmount: form.minOrderAmount === '' ? undefined : Number(form.minOrderAmount),
        thresholdCurrency: form.thresholdCurrency,
        discountCurrency: rateForm.baseCurrency,
        maxDiscountAmount: form.maxDiscountAmount === '' ? undefined : Number(form.maxDiscountAmount),
        maxUses: form.maxUses === '' ? undefined : Number(form.maxUses),
        maxUsesPerUser: form.maxUsesPerUser === '' ? undefined : Number(form.maxUsesPerUser),
        startsAt: form.startsAt ? new Date(`${form.startsAt}T00:00:00`).toISOString() : undefined,
        expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59`).toISOString() : undefined,
        isActive: form.isActive,
        freeDelivery: form.freeDelivery,
        isFirstOrderOnly: form.isFirstOrderOnly,
        isStackable: form.isStackable,
        eligibleProductIds: listFromText(form.eligibleProductIds),
        eligibleCategoryIds: listFromText(form.eligibleCategoryIds),
        eligibleCustomerIds: listFromText(form.eligibleCustomerIds),
      }
      if (editing) await updateAdminCoupon(editing.id, payload)
      else await createAdminCoupon(payload)
      toast.success(editing ? 'تم تحديث الكوبون / Coupon updated' : 'تم إنشاء الكوبون / Coupon created')
      setShowForm(false)
      await load()
    } catch (error) {
      toast.error(errorText(error))
    } finally {
      setSaving(false)
    }
  }

  const toggleCoupon = async (coupon: AdminCoupon) => {
    try {
      await updateAdminCoupon(coupon.id, { isActive: !coupon.isActive })
      await load()
    } catch (error) {
      toast.error(errorText(error))
    }
  }

  const saveRate = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await upsertExchangeRate({ ...rateForm, rate: Number(rateForm.rate), isActive: true })
      toast.success('تم حفظ سعر الصرف / Exchange rate saved')
      setRateForm((previous) => ({ ...previous, rate: '' }))
      await load()
    } catch (error) {
      toast.error(errorText(error))
    } finally {
      setSaving(false)
    }
  }

  const filtered = coupons.filter((coupon) =>
    `${coupon.code} ${coupon.name}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الكوبونات والخصومات</h1>
          <p className="text-sm text-gray-500 mt-1">إدارة حقيقية للحد الشرائي والعملة والصلاحية والاستخدام</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg">
          <Plus className="w-4 h-4" /> كوبون جديد
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <h2 className="font-bold text-gray-900 mb-3">سعر الصرف الموحد</h2>
        <p className="text-xs text-gray-500 mb-3">السعر يعني: كم وحدة من عملة الطلب تساوي وحدة واحدة من عملة الحد. يُحفظ السعر المستخدم داخل الطلب.</p>
        <form onSubmit={saveRate} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input value={rateForm.baseCurrency} onChange={(e) => setRateForm({ ...rateForm, baseCurrency: e.target.value.toUpperCase() })} className="p-2 border rounded" placeholder="عملة الطلب" />
          <input value={rateForm.quoteCurrency} onChange={(e) => setRateForm({ ...rateForm, quoteCurrency: e.target.value.toUpperCase() })} className="p-2 border rounded" placeholder="عملة الحد" />
          <input type="number" min="0" step="0.00000001" value={rateForm.rate} onChange={(e) => setRateForm({ ...rateForm, rate: e.target.value })} className="p-2 border rounded" placeholder="السعر" required />
          <button disabled={saving} className="bg-gray-900 text-white rounded px-4 disabled:opacity-50">حفظ السعر</button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {rates.map((rate) => (
            <span key={rate.id} className="text-xs bg-gray-100 rounded px-2 py-1">
              1 {rate.quoteCurrency} = {rate.rate} {rate.baseCurrency} ({rate.isActive ? 'فعال' : 'متوقف'})
            </span>
          ))}
        </div>
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بكود الكوبون" className="w-full pr-10 pl-4 py-2.5 border rounded-lg" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 animate-spin text-orange-500" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((coupon) => {
            const expired = new Date(coupon.expiresAt).getTime() < Date.now()
            const status = !coupon.isActive ? 'معطل' : expired ? 'منتهي' : 'نشط'
            return (
              <div key={coupon.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center"><Tag className="w-5 h-5 text-orange-500" /></div>
                    <div><p className="font-bold text-lg font-mono">{coupon.code}</p><p className="text-xs text-gray-500">{coupon.name}</p></div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${status === 'نشط' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{status}</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>نوع الخصم</span><strong>{coupon.freeDelivery ? 'توصيل مجاني' : coupon.discountType === 'percentage' ? 'نسبة مئوية' : 'مبلغ ثابت'}</strong></div>
                  <div className="flex justify-between"><span>القيمة</span><strong>{coupon.freeDelivery ? 'مجاني' : coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `${coupon.discountValue} ${coupon.discountCurrency}`}</strong></div>
                  <div className="flex justify-between"><span>الحد الشرائي</span><strong>{Number(coupon.minOrderAmount || 0)} {coupon.thresholdCurrency}</strong></div>
                  <div className="flex justify-between"><span>الاستخدام</span><strong>{coupon.usesCount} / {coupon.maxUses ?? '∞'}</strong></div>
                  <div className="flex justify-between"><span>إجمالي الخصومات</span><strong>{Number(coupon.totalDiscount || 0)} {coupon.discountCurrency}</strong></div>
                  <div className="flex justify-between"><span>الانتهاء</span><strong>{toDateInput(coupon.expiresAt)}</strong></div>
                </div>
                <div className="flex gap-2 mt-4 pt-3 border-t">
                  <button onClick={() => openEdit(coupon)} className="flex-1 inline-flex justify-center items-center gap-1 px-3 py-2 bg-gray-100 rounded text-sm"><Edit2 className="w-4 h-4" /> تعديل</button>
                  <button onClick={() => void openHistory(coupon)} className="px-3 py-2 bg-gray-100 rounded" title="سجل الاسترداد"><History className="w-4 h-4" /></button>
                  <button onClick={() => void toggleCoupon(coupon)} className="px-3 py-2 bg-gray-100 rounded" title="تفعيل/تعطيل"><Power className="w-4 h-4" /></button>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              <Ticket className="w-10 h-10 mx-auto mb-3" /> لا توجد كوبونات محفوظة بعد
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">{editing ? 'تعديل الكوبون' : 'كوبون جديد'}</h3>
            <form onSubmit={saveCoupon} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-sm">الكود<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">الاسم<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">نوع الخصم<select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as CouponFormState['discountType'] })} className="w-full mt-1 p-2 border rounded"><option value="percentage">نسبة مئوية</option><option value="fixed_amount">مبلغ ثابت</option></select></label>
              <label className="text-sm">قيمة الخصم<input type="number" min="0" step="0.01" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Minimum Purchase Amount<input type="number" min="0" step="0.01" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Threshold Currency<input value={form.thresholdCurrency} onChange={(e) => setForm({ ...form, thresholdCurrency: e.target.value.toUpperCase() })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Maximum Discount<input type="number" min="0" step="0.01" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Coupon Expiry<input required type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Start Date<input type="date" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Usage Limit<input type="number" min="1" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">Per-Customer Limit<input type="number" min="1" value={form.maxUsesPerUser} onChange={(e) => setForm({ ...form, maxUsesPerUser: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">معرفات المنتجات (افصل بفاصلة)<input value={form.eligibleProductIds} onChange={(e) => setForm({ ...form, eligibleProductIds: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">معرفات التصنيفات<input value={form.eligibleCategoryIds} onChange={(e) => setForm({ ...form, eligibleCategoryIds: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <label className="text-sm">معرفات العملاء<input value={form.eligibleCustomerIds} onChange={(e) => setForm({ ...form, eligibleCustomerIds: e.target.value })} className="w-full mt-1 p-2 border rounded" /></label>
              <div className="sm:col-span-2 flex flex-wrap gap-4 text-sm">
                <label><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> نشط</label>
                <label><input type="checkbox" checked={form.freeDelivery} onChange={(e) => setForm({ ...form, freeDelivery: e.target.checked })} /> توصيل مجاني</label>
                <label><input type="checkbox" checked={form.isFirstOrderOnly} onChange={(e) => setForm({ ...form, isFirstOrderOnly: e.target.checked })} /> الطلب الأول فقط</label>
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 mt-3">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border rounded">إلغاء</button>
                <button disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded disabled:opacity-50">{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {historyCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setHistoryCoupon(null)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">سجل الاسترداد — {historyCoupon.code}</h3>
              <button onClick={() => setHistoryCoupon(null)} className="px-3 py-1 border rounded text-sm">إغلاق</button>
            </div>
            {historyLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-orange-500" /></div>
            ) : historyRows.length === 0 ? (
              <p className="text-center text-gray-500 py-8">لا توجد عمليات استرداد لهذا الكوبون بعد.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-2">الطلب</th>
                      <th className="p-2">الحالة</th>
                      <th className="p-2">الخصم</th>
                      <th className="p-2">التاريخ</th>
                      <th className="p-2">الاستخدام</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyRows.map((row) => (
                      <tr key={row.id} className="border-t border-gray-100">
                        <td className="p-2 font-mono text-xs">{row.orderNumber || row.orderId}</td>
                        <td className="p-2">{row.orderStatus || '—'}</td>
                        <td className="p-2">{Number(row.discountAmount)} {row.currency}</td>
                        <td className="p-2 text-xs">{new Date(row.createdAt).toLocaleString('ar')}</td>
                        <td className="p-2">
                          {row.releasedAt ? (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">مُعاد ({row.releaseReason || 'إلغاء'})</span>
                          ) : (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">مستهلك</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="mt-4 text-xs text-gray-400 flex items-center gap-1"><Percent className="w-3 h-3" /> جميع الحسابات النهائية تتم في Backend باستخدام أسعار المنتجات الحالية.</div>
    </div>
  )
}
