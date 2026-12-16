import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Trash2, Sparkles, ShoppingCart, ArrowLeft } from 'lucide-react'
import { useWishlistStore } from '../../stores/wishlistStore'
import { useCartStore } from '../../stores/cartStore'
import { formatPrice } from '../../lib/utils'
import toast from 'react-hot-toast'

const t = {
  title: 'المفضلة',
  titleEn: 'Wishlist',
  emptyTitle: 'المفضلة فارغة',
  emptyTitleEn: 'Your wishlist is empty',
  emptyDesc: 'اضغط على القلب لحفظ منتجاتك المفضلة',
  emptyDescEn: 'Tap the heart to save your favorite products',
  startShopping: 'تصفح المنتجات',
  startShoppingEn: 'Browse Products',
  itemsCount: 'منتجات',
  itemsCountEn: 'items',
  remove: 'إزالة',
  addToCart: 'أضف إلى العربة',
  addToCartEn: 'Add to Cart',
  addedToCart: 'تمت الإضافة إلى العربة',
}

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore()
  const addToCart = useCartStore((state) => state.addItem)

  const handleRemove = (id: string, nameAr?: string) => {
    removeItem(id)
    toast.success(`تم إزالة ${nameAr || 'المنتج'} من المفضلة`)
  }

  const handleAddToCart = (item: (typeof items)[0]) => {
    addToCart({
      id: item.id,
      productId: item.productId,
      name: item.name,
      nameAr: item.nameAr,
      image: item.image,
      price: item.salePrice ?? item.basePrice,
    })
    toast.success(t.addedToCart)
  }

  if (items.length === 0) {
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
            className="w-32 h-32 bg-gradient-to-br from-red-100 to-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg"
          >
            <Heart className="w-14 h-14 text-red-500" strokeWidth={1.5} />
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
            {t.startShopping}
            <span className="text-orange-200 text-sm font-normal">/ {t.startShoppingEn}</span>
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t.title}
              <span className="block text-sm font-normal text-gray-500 mt-0.5">{t.titleEn}</span>
            </h1>
          </div>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            {items.length} {t.itemsCount}
          </span>
        </div>

        {/* Items */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <Link to={`/products/${item.slug}`} className="block relative aspect-square bg-gray-50 rounded-xl overflow-hidden mb-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.nameAr || item.name}
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  ) : (
                    <span className="text-4xl">🥬</span>
                  )}
                </Link>

                <div className="space-y-2">
                  <Link to={`/products/${item.slug}`}>
                    <h3 className="font-bold text-gray-900 text-sm leading-tight hover:text-orange-600 transition-colors">
                      {item.nameAr || item.name}
                    </h3>
                  </Link>
                  {item.nameAr && (
                    <p className="text-xs text-gray-400">{item.name}</p>
                  )}

                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-orange-600 text-lg">
                      {formatPrice(item.salePrice ?? item.basePrice)}
                    </span>
                    {item.salePrice && item.salePrice < item.basePrice && (
                      <span className="text-sm text-gray-400 line-through">
                        {formatPrice(item.basePrice)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAddToCart(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      {t.addToCart}
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleRemove(item.id, item.nameAr)}
                      className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      title={t.remove}
                    >
                      <Trash2 className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex justify-start">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.startShopping}
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
