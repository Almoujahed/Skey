import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Tag, Sparkles, ShoppingCart, Percent } from 'lucide-react'
import { useOffers, categoryFallbackImages } from '../../hooks/useProducts'
import { useCartStore } from '../../stores/cartStore'
import { formatPrice } from '../../lib/utils'
import ProductImage from '../../components/ProductImage'
import toast from 'react-hot-toast'

const t = {
  title: 'العروض',
  titleEn: 'Offers',
  subtitle: 'أفضل الخصومات على منتجاتك المفضلة',
  subtitleEn: 'Best discounts on your favorite products',
  emptyTitle: 'لا توجد عروض حالياً',
  emptyTitleEn: 'No offers available right now',
  emptyDesc: 'تابعنا، العروض قادمة قريباً',
  emptyDescEn: 'Stay tuned, offers are coming soon',
  browseProducts: 'تصفح المنتجات',
  browseProductsEn: 'Browse Products',
  addToCart: 'أضف إلى العربة',
  addToCartEn: 'Add to Cart',
  addedToCart: 'تمت الإضافة إلى العربة',
}

export default function OffersPage() {
  const { data: offersData, isLoading } = useOffers()
  const addToCart = useCartStore((state) => state.addItem)
  const offers = offersData?.items || []

  const handleAddToCart = (product: (typeof offers)[0]) => {
    addToCart({
      id: product.id,
      productId: product.id,
      name: product.name,
      nameAr: product.nameAr,
      image: product.images?.[0]?.url || '',
      price: product.salePrice ?? product.basePrice,
    })
    toast.success(t.addedToCart)
  }

  if (isLoading && offers.length === 0) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-6xl" dir="rtl">
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded-lg w-1/3 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 h-80 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (offers.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4" dir="rtl">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center max-w-md mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
            className="w-32 h-32 bg-gradient-to-br from-green-100 to-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg"
          >
            <Tag className="w-14 h-14 text-green-600" strokeWidth={1.5} />
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {t.emptyTitle}
            <span className="block text-sm font-normal text-gray-500 mt-1">{t.emptyTitleEn}</span>
          </h1>
          <p className="text-gray-500 mb-8 text-sm">
            {t.emptyDesc}
            <span className="block text-xs text-gray-400 mt-1">{t.emptyDescEn}</span>
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:-translate-y-0.5"
          >
            <Sparkles className="w-4 h-4" />
            {t.browseProducts}
            <span className="text-orange-200 text-sm font-normal">/ {t.browseProductsEn}</span>
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t.title}
              <span className="block text-sm font-normal text-gray-500 mt-0.5">{t.titleEn}</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {t.subtitle}
              <span className="block text-xs text-gray-400">{t.subtitleEn}</span>
            </p>
          </div>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full self-start">
            {offers.length} عرض
          </span>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {offers.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <Link to={`/products/${product.slug}`} className="block relative aspect-square bg-gray-50 overflow-hidden">
                <ProductImage
                  src={product.images?.[0]?.url}
                  alt={product.nameAr || product.name}
                  fallbackSrc={categoryFallbackImages[product.category?.slug || ''] || categoryFallbackImages.groceries}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  containerClassName="w-full h-full"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-orange-500 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1">
                  <Percent className="w-3 h-3" />
                  -{product.discountPercentage}%
                </span>
              </Link>

              <div className="p-4 space-y-2">
                <Link to={`/products/${product.slug}`}>
                  <h3 className="font-bold text-gray-900 text-sm leading-tight hover:text-orange-600 transition-colors">
                    {product.nameAr || product.name}
                  </h3>
                </Link>
                {product.nameAr && (
                  <p className="text-xs text-gray-400">{product.name}</p>
                )}

                <div className="flex items-baseline gap-2 pt-1">
                  <span className="font-bold text-orange-600 text-lg">
                    {formatPrice(product.salePrice ?? product.basePrice)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(product.basePrice)}
                  </span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAddToCart(product)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {t.addToCart}
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
