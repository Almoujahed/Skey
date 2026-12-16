import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  Truck,
  Tag,
  PackageOpen,
  Sparkles,
  Loader2,
  X,
} from 'lucide-react'
import { useCartStore } from '../../stores/cartStore'
import { useAuthStore } from '../../stores/authStore'
import { formatPrice } from '../../lib/utils'
import { CouponQuote, quoteCoupon } from '../../lib/couponApi'
import toast from 'react-hot-toast'

const t = {
  cartTitle: 'عربة التسوق',
  cartTitleEn: 'Shopping Cart',
  emptyTitle: 'عربة التسوق فارغة',
  emptyTitleEn: 'Your cart is empty',
  emptyDesc: 'أضف بعض المنتجات للبدء',
  emptyDescEn: 'Add some items to get started',
  startShopping: 'ابدأ التسوق',
  startShoppingEn: 'Start Shopping',
  itemsCount: 'منتجات',
  itemsCountEn: 'items',
  orderSummary: 'ملخص الطلب',
  orderSummaryEn: 'Order Summary',
  couponPlaceholder: 'أدخل كود الخصم',
  couponPlaceholderEn: 'Coupon code',
  apply: 'تطبيق',
  applyEn: 'Apply',
  subtotal: 'المجموع الفرعي',
  subtotalEn: 'Subtotal',
  deliveryFee: 'رسوم التوصيل',
  deliveryFeeEn: 'Delivery Fee',
  freeDelivery: 'توصيل مجاني!',
  freeDeliveryEn: 'Free delivery!',
  discount: 'الخصم',
  discountEn: 'Discount',
  total: 'الإجمالي',
  totalEn: 'Total',
  proceedCheckout: 'المتابعة إلى الدفع',
  proceedCheckoutEn: 'Proceed to Checkout',
  remove: 'إزالة',
  removeEn: 'Remove',
  free: 'مجاني',
  freeEn: 'Free',
}

const apiErrorMessage = (error: any): string =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  'تعذر التحقق من الكوبون / Coupon validation failed'

export default function CartPage() {
  const navigate = useNavigate()
  const {
    items,
    updateQuantity,
    removeItem,
    getSubtotal,
    getDeliveryFee,
    getTotal,
    couponCode: savedCouponCode,
    setCouponCode,
    clearCoupon,
  } = useCartStore()
  const { isAuthenticated } = useAuthStore()
  const [code, setCode] = useState(savedCouponCode)
  const [quote, setQuote] = useState<CouponQuote | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const requestSequence = useRef(0)

  const itemsSignature = items
    .map((item) => `${item.productId}:${item.variant?.id || ''}:${item.quantity}:${item.price}`)
    .join('|')

  const evaluateCoupon = useCallback(
    async (couponCode: string, notify: boolean) => {
      const normalized = couponCode.trim().toUpperCase()
      if (!normalized) return
      if (!isAuthenticated) {
        setMessage({ type: 'info', text: 'يرجى تسجيل الدخول لتطبيق الكوبون / Sign in to apply a coupon' })
        return
      }

      const sequence = ++requestSequence.current
      setLoading(true)
      try {
        const result = await quoteCoupon(
          normalized,
          items.map((item) => ({
            productId: item.productId,
            variantId: item.variant?.id,
            quantity: item.quantity,
          }))
        )
        if (sequence !== requestSequence.current) return
        setQuote(result)
        if (result.eligible || result.reasonCode === 'COUPON_THRESHOLD_NOT_MET') {
          setCouponCode(result.coupon.code)
        }
        if (result.eligible) {
          setMessage({
            type: 'success',
            text: `أصبحت مؤهلاً للخصم: ${result.coupon.code} / You are eligible for ${result.coupon.code}`,
          })
          if (notify) toast.success('تم تطبيق الكوبون بنجاح / Coupon applied')
        } else {
          const remaining = result.thresholdAmount > 0
            ? ` — المتبقي ${result.remainingAmount} ${result.thresholdCurrency} / Remaining ${result.remainingAmount} ${result.thresholdCurrency}`
            : ''
          setMessage({ type: 'info', text: `${result.reason || 'Coupon is not eligible'}${remaining}` })
          if (notify) toast.error(result.reason || 'Coupon is not eligible')
        }
      } catch (error) {
        if (sequence !== requestSequence.current) return
        setQuote(null)
        clearCoupon()
        const text = apiErrorMessage(error)
        setMessage({ type: 'error', text })
        if (notify) toast.error(text)
      } finally {
        if (sequence === requestSequence.current) setLoading(false)
      }
    },
    [items, isAuthenticated, setCouponCode, clearCoupon]
  )

  useEffect(() => {
    if (savedCouponCode && items.length > 0) {
      void evaluateCoupon(savedCouponCode, false)
    } else {
      setQuote(null)
    }
  }, [itemsSignature, savedCouponCode, items.length, evaluateCoupon])

  const handleRemoveItem = (id: string, nameAr?: string) => {
    removeItem(id)
    toast.success(`تم إزالة ${nameAr || 'المنتج'} من العربة`)
  }

  const handleRemoveCoupon = () => {
    requestSequence.current += 1
    setQuote(null)
    clearCoupon()
    setCode('')
    setMessage(null)
  }

  const subtotal = getSubtotal()
  const hasValidQuote = Boolean(quote?.eligible && quote.coupon.code === savedCouponCode)
  const discount = hasValidQuote ? quote!.discount : 0
  const deliveryFee = hasValidQuote ? quote!.deliveryFee : getDeliveryFee()
  const total = hasValidQuote ? quote!.total : getTotal()
  const currency = quote?.currency || 'YER'

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4" dir="rtl">
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="text-center max-w-md mx-auto">
          <div className="w-32 h-32 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg">
            <PackageOpen className="w-14 h-14 text-orange-500" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t.emptyTitle}<span className="block text-sm font-normal text-gray-500 mt-1">{t.emptyTitleEn}</span></h1>
          <p className="text-gray-500 mb-8 text-sm">{t.emptyDesc}<span className="block text-xs text-gray-400 mt-1">{t.emptyDescEn}</span></p>
          <Link to="/products" className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-bold shadow-lg">
            <Sparkles className="w-4 h-4" />
            {t.startShopping}<span className="text-orange-200 text-sm font-normal">/ {t.startShoppingEn}</span>
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl" dir="rtl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.cartTitle}<span className="block text-sm font-normal text-gray-500 mt-0.5">{t.cartTitleEn}</span></h1>
          </div>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">{items.length} {t.itemsCount}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence mode="popLayout">
              {items.map((item, index) => (
                <motion.div key={item.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03 }} className="flex gap-4 bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                  <div className="w-24 h-24 bg-gray-50 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                    {item.image ? <img src={item.image} alt={item.nameAr || item.name} className="w-full h-full object-cover" loading="eager" /> : <span className="text-3xl">🥬</span>}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm leading-tight">{item.nameAr || item.name}</h3>
                      {item.nameAr && <p className="text-xs text-gray-400 mt-0.5">{item.name}</p>}
                      {item.variant && <p className="text-xs text-gray-500 mt-1">{item.variant.name}</p>}
                    </div>
                    <p className="font-bold text-orange-600 text-lg mt-2">{formatPrice((item.variant?.priceAdjustment || 0) + item.price, currency)}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between gap-3">
                    <button onClick={() => handleRemoveItem(item.id, item.nameAr)} className="p-2 text-gray-400 hover:text-red-500 rounded-xl" title={t.remove}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center bg-gray-50 rounded-xl border border-gray-200">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2.5"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2.5"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
              <h2 className="font-bold text-gray-900 mb-1">{t.orderSummary}<span className="block text-xs font-normal text-gray-400">{t.orderSummaryEn}</span></h2>
              <div className="flex gap-2 mt-4 mb-3">
                <div className="relative flex-1">
                  <Tag className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder={t.couponPlaceholder}
                    className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                    dir="rtl"
                    disabled={loading}
                  />
                </div>
                <button onClick={() => void evaluateCoupon(code, true)} disabled={loading || !code.trim()} className="px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold disabled:opacity-50 whitespace-nowrap">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t.apply}
                </button>
                {savedCouponCode && (
                  <button onClick={handleRemoveCoupon} className="p-2 text-gray-400 hover:text-red-500" title={t.remove}><X className="w-4 h-4" /></button>
                )}
              </div>

              {savedCouponCode && <p className="text-xs text-gray-500 mb-3">الكوبون المحدد: <strong>{savedCouponCode}</strong></p>}
              {message && (
                <div className={`mb-4 rounded-xl px-3 py-2 text-xs ${message.type === 'success' ? 'bg-green-50 text-green-700' : message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'}`} role="status">
                  {message.text}
                </div>
              )}

              {quote && quote.thresholdAmount > 0 && (
                <div className="mb-4 rounded-xl bg-gray-50 p-3 text-xs space-y-1">
                  <div className="flex justify-between"><span>الحد المطلوب / Required</span><strong>{quote.thresholdAmount} {quote.thresholdCurrency}</strong></div>
                  <div className="flex justify-between"><span>المؤهل / Eligible</span><strong>{quote.thresholdSubtotal} {quote.thresholdCurrency}</strong></div>
                  {!quote.eligible && quote.reasonCode === 'COUPON_THRESHOLD_NOT_MET' && (
                    <div className="flex justify-between text-orange-600"><span>المتبقي / Remaining</span><strong>{quote.remainingAmount} {quote.thresholdCurrency}</strong></div>
                  )}
                  {quote.exchangeRate !== 1 && <div className="text-gray-400">1 {quote.thresholdCurrency} = {quote.exchangeRate} {quote.currency}</div>}
                </div>
              )}

              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">{t.subtotal}</span><span>{formatPrice(subtotal, currency)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">{t.deliveryFee}</span><span>{deliveryFee === 0 ? t.free : formatPrice(deliveryFee, currency)}</span></div>
                {hasValidQuote && discount > 0 && (
                  <div className="flex justify-between text-green-600"><span>{t.discount}</span><span className="font-bold">-{formatPrice(discount, currency)}</span></div>
                )}
                {deliveryFee === 0 && <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg"><Truck className="w-3.5 h-3.5" />{t.freeDelivery}</div>}
                <div className="border-t border-gray-100 pt-3 flex justify-between"><span className="font-bold text-base">{t.total}</span><span className="font-bold text-orange-600 text-xl">{formatPrice(total, currency)}</span></div>
              </div>

              <button onClick={() => navigate('/checkout')} className="w-full mt-5 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg">
                {t.proceedCheckout}<ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
