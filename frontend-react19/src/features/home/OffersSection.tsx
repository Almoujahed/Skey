import { memo } from 'react'
import { motion } from 'framer-motion'
import { useFlashSale, categoryFallbackImages } from '../../hooks/useProducts'
import { Link } from 'react-router-dom'
import { Crown, ChevronLeft, Plus, Minus } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../../contexts/LanguageContext'
import { getDisplayName } from '../../lib/i18nHelpers'
import ProductImage from '../../components/ProductImage'

function CountdownTimer() {
  const [time] = useState({ days: 2, hours: 15, minutes: 30 })
  const { t } = useLanguage()

  // Simple static timer display (no interval to avoid re-renders)
  const formatNum = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="flex items-center gap-1.5" dir="ltr">
      {[
        { value: formatNum(time.days), label: t('home.day') },
        { value: ':', label: '' },
        { value: formatNum(time.hours), label: t('home.hour') },
        { value: ':', label: '' },
        { value: formatNum(time.minutes), label: t('home.minute') },
      ].map((item, i) => (
        <div key={i} className="flex flex-col items-center">
          {item.value === ':' ? (
            <span className="text-green-600 font-bold text-lg -mt-2">:</span>
          ) : (
            <div className="bg-green-600 text-white rounded-md px-2 py-1 min-w-[28px] text-center">
              <span className="text-sm font-bold">{item.value}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

const ProductCard = memo(function ProductCard({ product, index }: { product: any; index: number }) {
  const [quantity, setQuantity] = useState(0)
  const { lang, t } = useLanguage()
  const discount = product.salePrice
    ? Math.round((product.basePrice - product.salePrice) / product.basePrice * 100)
    : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.3 }}
      className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col"
    >
      <div className="relative p-3">
        {discount > 0 && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded z-10">
            -{discount}%
          </div>
        )}
        <ProductImage
          src={product.images?.[0]?.url}
          alt={getDisplayName(product, lang)}
          fallbackSrc={categoryFallbackImages[product.category?.slug || ''] || categoryFallbackImages.groceries}
          className="w-full h-full object-cover"
          containerClassName="w-full"
          aspectRatio="square"
        />
      </div>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-sm font-bold text-gray-800 mb-0.5">{getDisplayName(product, lang)}</h3>
        <p className="text-xs text-gray-500 mb-2">{product.unit}</p>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-bold text-gray-900">{product.salePrice || product.basePrice} ج.م</span>
          {product.salePrice && product.salePrice < product.basePrice && (
            <span className="text-xs text-gray-400 line-through">{product.basePrice} ج.م</span>
          )}
        </div>
        <div className="mt-auto">
          {quantity === 0 ? (
            <button
              onClick={() => setQuantity(1)}
              className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-bold py-2 rounded-lg transition-colors duration-200 flex items-center justify-center gap-1"
            >
              <Plus size={16} />
              {t('common.add')}
            </button>
          ) : (
            <div className="flex items-center justify-between bg-green-50 rounded-lg px-3 py-2 border border-green-200">
              <button
                onClick={() => setQuantity((q) => Math.max(0, q - 1))}
                className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-green-600 hover:bg-gray-50"
              >
                <Minus size={14} />
              </button>
              <span className="text-sm font-bold text-gray-800">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-green-600 hover:bg-gray-50"
              >
                <Plus size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
})

export default function OffersSection() {
  const { data: offersData, isLoading } = useFlashSale()
  const { lang, t } = useLanguage()
  const products = offersData?.items || []

  return (
    <section className="py-6 px-4 md:px-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left side - Products */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-gray-900">{t('home.exclusiveOffers')}</h2>
                <CountdownTimer />
              </div>
              <Link to="/products" className="flex items-center gap-1 text-green-600 text-sm font-bold hover:text-green-700 transition-colors">
                {t('common.viewAll')}
                <ChevronLeft size={16} />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-100 p-3 animate-pulse">
                    <div className="h-32 bg-gray-200 rounded-lg mb-3" />
                    <div className="h-4 bg-gray-200 rounded mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {products.slice(0, 4).map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            )}
          </div>

          {/* Right side - Membership card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="lg:w-72 flex-shrink-0"
          >
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-200 h-full flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <Crown size={20} className="text-amber-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{t('home.membershipTitle')}</h3>
                  <p className="text-xs text-gray-500">{t('home.membershipSubtitle')}</p>
                </div>
              </div>
              <ul className="space-y-2 mb-4 flex-1">
                {[
                  t('home.membershipBenefit1'),
                  t('home.membershipBenefit2'),
                  t('home.membershipBenefit3'),
                  t('home.membershipBenefit4'),
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full flex-shrink-0" />
                    {benefit}
                  </li>
                ))}
              </ul>
              <button className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold py-3 rounded-xl transition-colors duration-200 shadow-sm">
                {t('common.subscribe')}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
