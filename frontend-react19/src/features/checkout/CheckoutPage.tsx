import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin,
  Clock,
  CreditCard,
  Lock,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Truck,
  ShieldCheck,
  Smartphone,
  Banknote,
  Building2,
  CalendarDays,
  Package,
} from 'lucide-react'
import { useCartStore } from '../../stores/cartStore'
import { useAuthStore } from '../../stores/authStore'
import { useCreateAddress } from '../../hooks/useAddresses'
import { useCreateOrder } from '../../hooks/useOrders'
import { formatPrice } from '../../lib/utils'
import { CouponQuote, quoteCoupon } from '../../lib/couponApi'
import toast from 'react-hot-toast'

// Ethiopian cities
const ethiopianCities = [
  'Addis Ababa',
  'Dire Dawa',
  'Mekelle',
  'Gondar',
  'Bahir Dar',
  'Hawassa',
  'Adama',
  'Jimma',
  'Harar',
  'Dessie',
  'Jijiga',
  'Shashamane',
  'Bishoftu',
  'Arba Minch',
  'Hosaena',
]

// Delivery time slots
const deliverySlots = [
  { id: '10-15', labelAr: '10-15 دقيقة', labelEn: '10-15 min', icon: Truck, urgent: true },
  { id: '15-30', labelAr: '15-30 دقيقة', labelEn: '15-30 min', icon: Truck, urgent: false },
  { id: '30-60', labelAr: '30-60 دقيقة', labelEn: '30-60 min', icon: Clock, urgent: false },
  { id: '1-2', labelAr: '1-2 ساعة', labelEn: '1-2 hours', icon: Clock, urgent: false },
  { id: 'scheduled', labelAr: 'مجدول', labelEn: 'Scheduled', icon: CalendarDays, urgent: false },
]

// Payment methods
const paymentMethods = [
  { id: 'cash', labelAr: 'الدفع عند الاستلام', labelEn: 'Cash on Delivery', icon: Banknote, descAr: 'ادفع نقداً عند استلام طلبك', descEn: 'Pay cash when you receive your order' },
  { id: 'telebirr', labelAr: 'تيليبير', labelEn: 'Telebirr', icon: Smartphone, descAr: 'الدفع عبر تيليبير', descEn: 'Pay via Telebirr mobile money' },
  { id: 'cbe_birr', labelAr: 'سي بي إي بير', labelEn: 'CBE Birr', icon: Building2, descAr: 'الدفع عبر سي بي إي بير', descEn: 'Pay via CBE Birr' },
  { id: 'bank_transfer', labelAr: 'تحويل بنكي', labelEn: 'Bank Transfer', icon: Building2, descAr: 'تحويل مباشر إلى الحساب البنكي', descEn: 'Direct bank transfer' },
  { id: 'credit_card', labelAr: 'بطاقة ائتمان', labelEn: 'Credit Card', icon: CreditCard, descAr: 'فيزا / ماستركارد', descEn: 'Visa / Mastercard' },
]

// Steps configuration
const steps = [
  { id: 'address', labelAr: 'العنوان', labelEn: 'Address', icon: MapPin },
  { id: 'time', labelAr: 'وقت التوصيل', labelEn: 'Delivery Time', icon: Clock },
  { id: 'payment', labelAr: 'الدفع', labelEn: 'Payment', icon: CreditCard },
  { id: 'review', labelAr: 'مراجعة', labelEn: 'Review', icon: ShieldCheck },
]

// Translations
const t = {
  signInRequired: 'يرجى تسجيل الدخول',
  signInRequiredEn: 'Please Sign In',
  signInDesc: 'يجب تسجيل الدخول لإتمام عملية الشراء',
  signInDescEn: 'You need to be logged in to checkout',
  signIn: 'تسجيل الدخول',
  signInEn: 'Sign In',
  emptyCart: 'عربة التسوق فارغة',
  emptyCartEn: 'Your cart is empty',
  continueShopping: 'مواصلة التسوق',
  continueShoppingEn: 'Continue Shopping',
  back: 'رجوع',
  backEn: 'Back',
  continue: 'متابعة',
  continueEn: 'Continue',
  placeOrder: 'تأكيد الطلب',
  placeOrderEn: 'Place Order',
  processing: 'جاري المعالجة...',
  processingEn: 'Processing...',
  selectAddress: 'اختر عنوان التوصيل',
  selectAddressEn: 'Select Delivery Address',
  city: 'المدينة',
  cityEn: 'City',
  area: 'المنطقة / الحي',
  areaEn: 'Area / Neighborhood',
  building: 'المبنى',
  buildingEn: 'Building',
  apartment: 'الشقة',
  apartmentEn: 'Apartment',
  phone: 'رقم الهاتف',
  phoneEn: 'Phone Number',
  addNewAddress: 'إضافة عنوان جديد',
  addNewAddressEn: 'Add New Address',
  selectTime: 'اختر وقت التوصيل',
  selectTimeEn: 'Select Delivery Time',
  selectPayment: 'اختر طريقة الدفع',
  selectPaymentEn: 'Select Payment Method',
  reviewOrder: 'مراجعة الطلب',
  reviewOrderEn: 'Review Your Order',
  orderSummary: 'ملخص الطلب',
  orderSummaryEn: 'Order Summary',
  subtotal: 'المجموع الفرعي',
  subtotalEn: 'Subtotal',
  deliveryFee: 'رسوم التوصيل',
  deliveryFeeEn: 'Delivery Fee',
  total: 'الإجمالي',
  totalEn: 'Total',
  free: 'مجاني',
  freeEn: 'Free',
  items: 'منتجات',
  itemsEn: 'items',
  deliveryAddress: 'عنوان التوصيل',
  deliveryAddressEn: 'Delivery Address',
  paymentMethod: 'طريقة الدفع',
  paymentMethodEn: 'Payment Method',
  deliveryTime: 'وقت التوصيل',
  deliveryTimeEn: 'Delivery Time',
  estimatedDelivery: 'وقت التوصيل المتوقع',
  estimatedDeliveryEn: 'Estimated Delivery',
  secureCheckout: 'دفع آمن ومشفر',
  secureCheckoutEn: 'Secure & encrypted checkout',
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, getSubtotal, getDeliveryFee, getTotal, clearCart, couponCode, clearCoupon } = useCartStore()
  const { isAuthenticated, user } = useAuthStore()
  const createAddress = useCreateAddress()
  const createOrder = useCreateOrder()
  const [currentStep, setCurrentStep] = useState(0)
  const [couponQuote, setCouponQuote] = useState<CouponQuote | null>(null)
  const [couponChecking, setCouponChecking] = useState(false)
  const [couponError, setCouponError] = useState('')
  const isProcessing = createAddress.isPending || createOrder.isPending || couponChecking

  // Address state
  const [selectedCity, setSelectedCity] = useState('')
  const [area, setArea] = useState('')
  const [building, setBuilding] = useState('')
  const [apartment, setApartment] = useState('')
  const [phone, setPhone] = useState('')

  // Delivery time state
  const [selectedSlot, setSelectedSlot] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('')

  const itemsSignature = items
    .map((item) => `${item.productId}:${item.variant?.id || ''}:${item.quantity}:${item.price}`)
    .join('|')

  useEffect(() => {
    let cancelled = false
    if (!couponCode || !isAuthenticated) {
      setCouponQuote(null)
      setCouponError('')
      return
    }
    setCouponChecking(true)
    quoteCoupon(
      couponCode,
      items.map((item) => ({
        productId: item.productId,
        variantId: item.variant?.id,
        quantity: item.quantity,
      }))
    )
      .then((result) => {
        if (cancelled) return
        setCouponQuote(result)
        setCouponError(result.eligible ? '' : result.reason || 'Coupon is not eligible')
      })
      .catch((error: any) => {
        if (cancelled) return
        setCouponQuote(null)
        setCouponError(error?.response?.data?.error?.message || error?.message || 'Coupon validation failed')
      })
      .finally(() => {
        if (!cancelled) setCouponChecking(false)
      })
    return () => {
      cancelled = true
    }
  }, [couponCode, isAuthenticated, itemsSignature])

  const appliedCoupon = Boolean(couponCode && couponQuote?.eligible && couponQuote.coupon.code === couponCode)
  const subtotal = getSubtotal()
  const deliveryFee = appliedCoupon ? couponQuote!.deliveryFee : getDeliveryFee()
  const couponDiscount = appliedCoupon ? couponQuote!.discount : 0
  const total = appliedCoupon ? couponQuote!.total : getTotal()
  const currency = couponQuote?.currency || 'YER'
  const couponInvalid = Boolean(couponCode && !couponChecking && (!couponQuote || !couponQuote.eligible))

  // Check if current step is valid
  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return selectedCity && area && building && phone.length >= 9
      case 1:
        return selectedSlot && (selectedSlot !== 'scheduled' || (scheduledDate && scheduledTime))
      case 2:
        return paymentMethod !== ''
      default:
        return true
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4" dir="rtl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            {t.signInRequired}
            <span className="block text-sm font-normal text-gray-500 mt-1">{t.signInRequiredEn}</span>
          </h1>
          <p className="text-gray-500 mb-6 text-sm">
            {t.signInDesc}
            <span className="block text-xs text-gray-400 mt-1">{t.signInDescEn}</span>
          </p>
          <button
            onClick={() => navigate('/login', { state: { from: '/checkout' } })}
            className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/25"
          >
            {t.signIn}
          </button>
        </motion.div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4" dir="rtl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t.emptyCart}</h1>
          <button
            onClick={() => navigate('/products')}
            className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-bold mt-4 hover:from-orange-600 hover:to-orange-700 transition-all"
          >
            {t.continueShopping}
          </button>
        </motion.div>
      </div>
    )
  }

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error('عربة التسوق فارغة / Cart is empty')
      return
    }
    if (couponInvalid) {
      toast.error(couponError || 'الكوبون لم يعد متاحاً لهذه السلة / Coupon is no longer eligible')
      return
    }

    try {
      const address = await createAddress.mutateAsync({
        label: 'Home',
        streetAddress: `${building}, ${area}`,
        city: selectedCity,
        subCity: area,
        buildingName: building,
        apartmentNumber: apartment,
        phone,
        country: 'Ethiopia',
        isDefault: true,
      })

      if (!address || !address.id) {
        throw new Error('فشل إنشاء العنوان / Address creation failed')
      }

      const order = await createOrder.mutateAsync({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          variantId: item.variant?.id,
          name: item.name,
          nameAr: item.nameAr,
          image: item.image,
          price: item.price + (item.variant?.priceAdjustment || 0),
          expectedUnitPrice: item.price + (item.variant?.priceAdjustment || 0),
        })),
        addressId: address.id,
        address,
        paymentMethod,
        subtotal,
        deliveryFee,
        total,
        couponCode: appliedCoupon ? couponCode : undefined,
        notes: `Phone: ${phone}`,
        deliverySlot: selectedSlot,
        scheduledDate,
        scheduledTime,
        user: user
          ? {
              firstName: user.firstName,
              lastName: user.lastName,
              phone,
              email: user.email,
            }
          : undefined,
      })

      try {
        clearCart()
        clearCoupon()
      } catch (cartError) {
        console.warn('Failed to clear cart:', cartError)
      }

      toast.success('تم تأكيد طلبك بنجاح! / Order placed successfully!')
      navigate(`/orders/${order.id}/tracking`)
    } catch (error: any) {
      console.error('Checkout error:', error)
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'فشل إتمام الطلب / Order failed'
      toast.error(message)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-5" dir="rtl">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t.selectAddress}
                <span className="block text-xs font-normal text-gray-400">{t.selectAddressEn}</span>
              </h2>
            </div>

            {/* City Dropdown */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t.city} <span className="text-red-500">*</span>
                <span className="text-xs text-gray-400 mr-1">/ {t.cityEn}</span>
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 text-right"
              >
                <option value="">اختر المدينة / Select City</option>
                {ethiopianCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Area */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t.area} <span className="text-red-500">*</span>
                <span className="text-xs text-gray-400 mr-1">/ {t.areaEn}</span>
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="مثال: بole / Example: Bole"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 text-right placeholder:text-gray-400"
                dir="rtl"
              />
            </div>

            {/* Building & Apartment */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  {t.building}
                  <span className="text-xs text-gray-400 mr-1">/ {t.buildingEn}</span>
                </label>
                <input
                  type="text"
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  placeholder="مثال: برج النخيل"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 text-right placeholder:text-gray-400"
                  dir="rtl"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  {t.apartment}
                  <span className="text-xs text-gray-400 mr-1">/ {t.apartmentEn}</span>
                </label>
                <input
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="مثال: 501"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 text-right placeholder:text-gray-400"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t.phone} <span className="text-red-500">*</span>
                <span className="text-xs text-gray-400 mr-1">/ {t.phoneEn}</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 9XX XXX XXX"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 text-right placeholder:text-gray-400"
                dir="ltr"
              />
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-5" dir="rtl">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t.selectTime}
                <span className="block text-xs font-normal text-gray-400">{t.selectTimeEn}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {deliverySlots.map((slot) => (
                <motion.div
                  key={slot.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedSlot(slot.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedSlot === slot.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-100 hover:border-orange-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        selectedSlot === slot.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      <slot.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{slot.labelAr}</span>
                        {slot.urgent && (
                          <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-full">
                            سريع
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">{slot.labelEn}</span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedSlot === slot.id ? 'border-orange-500' : 'border-gray-300'
                      }`}
                    >
                      {selectedSlot === slot.id && <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Scheduled date/time picker */}
            <AnimatePresence>
              {selectedSlot === 'scheduled' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">التاريخ / Date</label>
                      <input
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">الوقت / Time</label>
                      <input
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )

      case 2:
        return (
          <div className="space-y-5" dir="rtl">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t.selectPayment}
                <span className="block text-xs font-normal text-gray-400">{t.selectPaymentEn}</span>
              </h2>
            </div>

            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <motion.div
                  key={method.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === method.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-100 hover:border-orange-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        paymentMethod === method.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      <method.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-gray-900 block">{method.labelAr}</span>
                      <span className="text-xs text-gray-400 block">{method.labelEn}</span>
                      <span className="text-xs text-gray-500 mt-0.5 block">{method.descAr}</span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === method.id ? 'border-orange-500' : 'border-gray-300'
                      }`}
                    >
                      {paymentMethod === method.id && <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-5" dir="rtl">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t.reviewOrder}
                <span className="block text-xs font-normal text-gray-400">{t.reviewOrderEn}</span>
              </h2>
            </div>

            {/* Items */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center overflow-hidden border border-gray-100">
                    {item.image ? (
                      <img src={item.image} alt={item.nameAr || item.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg">🥬</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.nameAr || item.name}</p>
                    <p className="text-xs text-gray-500">
                      الكمية: {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Delivery Info Summary */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-gray-900">{t.deliveryAddress}</p>
                  <p className="text-xs text-gray-500">
                    {selectedCity}، {area}، {building}
                    {apartment && `، شقة ${apartment}`}
                  </p>
                  <p className="text-xs text-gray-500" dir="ltr">{phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-gray-900">{t.deliveryTime}</p>
                  <p className="text-xs text-gray-500">
                    {deliverySlots.find((s) => s.id === selectedSlot)?.labelAr}
                    {selectedSlot === 'scheduled' && scheduledDate && ` - ${scheduledDate}`}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-gray-900">{t.paymentMethod}</p>
                  <p className="text-xs text-gray-500">
                    {paymentMethods.find((m) => m.id === paymentMethod)?.labelAr}
                  </p>
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-orange-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t.subtotal}</span>
                <span className="font-medium text-gray-900">{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t.deliveryFee}</span>
                <span className={deliveryFee === 0 ? 'text-green-600 font-bold' : 'font-medium text-gray-900'}>
                  {deliveryFee === 0 ? t.free : formatPrice(deliveryFee, currency)}
                </span>
              </div>
              {appliedCoupon && couponDiscount > 0 && (
                <div className="flex justify-between text-sm text-green-700">
                  <span>الخصم / Discount ({couponCode})</span>
                  <span className="font-bold">-{formatPrice(couponDiscount, currency)}</span>
                </div>
              )}
              {couponError && <p className="text-xs text-red-600" role="alert">{couponError}</p>}
              {couponQuote?.eligible && couponQuote.thresholdAmount > 0 && (
                <p className="text-xs text-green-700">تم بلوغ الحد المطلوب: {couponQuote.thresholdAmount} {couponQuote.thresholdCurrency}</p>
              )}
              <div className="border-t border-orange-200 pt-2 flex justify-between">
                <span className="font-bold text-gray-900">{t.total}</span>
                <span className="font-bold text-orange-600 text-lg">{formatPrice(total, currency)}</span>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Stepper */}
        <div className="flex items-center justify-between mb-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <motion.div
                  initial={false}
                  animate={{
                    backgroundColor: index <= currentStep ? '#f97316' : '#f3f4f6',
                    color: index <= currentStep ? '#ffffff' : '#9ca3af',
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-sm"
                >
                  {index < currentStep ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </motion.div>
                <span
                  className={`text-xs mt-1.5 font-medium ${
                    index <= currentStep ? 'text-orange-600' : 'text-gray-400'
                  }`}
                >
                  {step.labelAr}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-2 rounded-full transition-colors ${
                    index < currentStep ? 'bg-orange-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm"
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex gap-3 mt-4">
              {currentStep > 0 && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors flex items-center gap-2"
                >
                  <ChevronRight className="w-4 h-4" />
                  {t.back}
                </motion.button>
              )}
              {currentStep < steps.length - 1 ? (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => isStepValid() && setCurrentStep(currentStep + 1)}
                  disabled={!isStepValid()}
                  className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
                >
                  {t.continue}
                  <ChevronLeft className="w-4 h-4" />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t.processing}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      {t.placeOrder} - {formatPrice(total)}
                    </>
                  )}
                </motion.button>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24"
            >
              <h3 className="font-bold text-gray-900 mb-4">
                {t.orderSummary}
                <span className="block text-xs font-normal text-gray-400">{t.orderSummaryEn}</span>
              </h3>

              <div className="space-y-3 mb-4">
                {items.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
                      {item.image ? (
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm">🥬</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{item.nameAr || item.name}</p>
                      <p className="text-[10px] text-gray-400">x{item.quantity}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-900">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                {items.length > 4 && (
                  <p className="text-xs text-gray-400 text-center">+{items.length - 4} منتجات أخرى</p>
                )}
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t.subtotal}</span>
                  <span className="font-medium text-gray-900">{formatPrice(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t.deliveryFee}</span>
                  <span className={deliveryFee === 0 ? 'text-green-600 font-bold' : 'font-medium text-gray-900'}>
                    {deliveryFee === 0 ? t.free : formatPrice(deliveryFee, currency)}
                  </span>
                </div>
                {appliedCoupon && couponDiscount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>الخصم / Discount ({couponCode})</span>
                    <span className="font-bold">-{formatPrice(couponDiscount, currency)}</span>
                  </div>
                )}
                {couponError && <p className="text-xs text-red-600" role="alert">{couponError}</p>}
                <div className="border-t border-gray-100 pt-2 flex justify-between">
                  <span className="font-bold text-gray-900">{t.total}</span>
                  <span className="font-bold text-orange-600">{formatPrice(total, currency)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
                <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                <span>{t.secureCheckout}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
