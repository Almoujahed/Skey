import { memo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ChevronLeft, Plus, Minus } from 'lucide-react'
import { useState } from 'react'
import { useFeaturedProducts, categoryFallbackImages } from '../../hooks/useProducts'
import { useLanguage } from '../../contexts/LanguageContext'
import { getDisplayName } from '../../lib/i18nHelpers'
import ProductImage from '../../components/ProductImage'

const ProductCard = memo(function ProductCard({ product, index }: { product: any; index: number }) {
  const [quantity, setQuantity] = useState(0)
  const { lang, t } = useLanguage()
  const discount = product.salePrice
    ? Math.round(((product.basePrice - product.salePrice) / product.basePrice) * 100)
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
          <span className="text-sm font-bold text-gray-900">
            {product.salePrice || product.basePrice} ج.م
          </span>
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

export default function FeaturedProductsSection({ excludeIds }: { excludeIds?: Set<string> }) {
  const { data, isLoading } = useFeaturedProducts()
  const { lang, t } = useLanguage()
  const products = (data?.items || []).filter((p) => !excludeIds?.has(p.id))

  if (!isLoading && products.length === 0) return null

  return (
    <section className="py-6 px-4 md:px-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">{t('home.featuredProducts')}</h2>
          <Link
            to="/products"
            className="flex items-center gap-1 text-green-600 text-sm font-bold hover:text-green-700 transition-colors"
          >
            {t('common.viewAll')}
            <ChevronLeft size={16} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
