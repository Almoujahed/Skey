import { motion } from 'framer-motion'
import { useCategories } from '../../hooks/useProducts'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../contexts/LanguageContext'
import { getDisplayName } from '../../lib/i18nHelpers'

// Real photographic images from Unsplash for each category
const categoryImages: Record<string, { image: string; gradient: string }> = {
  groceries: {
    image: '/images/grocery-category.jpg',
    gradient: 'from-amber-400 to-orange-500',
  },
  fruits: {
    image: '/images/categories/photo-1619566636858-adf3ef46400b.jpg',
    gradient: 'from-red-400 to-rose-500',
  },
  vegetables: {
    image: '/images/categories/photo-1566385101042-1a0aa0c1268c.jpg',
    gradient: 'from-green-400 to-emerald-500',
  },
  dairy: {
    image: '/images/categories/photo-1563636619-e9143da7973b.jpg',
    gradient: 'from-blue-400 to-cyan-500',
  },
  bakery: {
    image: '/images/categories/photo-1509440159596-0249088772ff.jpg',
    gradient: 'from-amber-300 to-yellow-500',
  },
  meat: {
    image: '/images/categories/photo-1544025162-d76694265947.jpg',
    gradient: 'from-red-500 to-rose-600',
  },
  frozen: {
    image: '/images/categories/photo-1627435601361-ec25f5b1d0e5.jpg',
    gradient: 'from-cyan-300 to-blue-400',
  },
  beverages: {
    image: '/images/categories/photo-1622483767028-3f66f32aef97.jpg',
    gradient: 'from-orange-400 to-amber-500',
  },
  'personal-care': {
    image: '/images/categories/photo-1556228720-195a672e8a03.jpg',
    gradient: 'from-pink-400 to-rose-400',
  },
  cleaning: {
    image: '/images/categories/photo-1563453392212-326f5e854473.jpg',
    gradient: 'from-teal-400 to-cyan-500',
  },
  snacks: {
    image: '/images/categories/photo-1599599810769-bcde5a160d32.jpg',
    gradient: 'from-yellow-400 to-amber-500',
  },
  pharmacy: {
    image: '/images/categories/photo-1584308666744-24d5c474f2ae.jpg',
    gradient: 'from-violet-400 to-purple-500',
  },
  electronics: {
    image: '/images/categories/photo-1498049794561-7780e7231661.jpg',
    gradient: 'from-slate-400 to-gray-500',
  },
  beauty: {
    image: '/images/categories/photo-1596462502278-27bfdc403348.jpg',
    gradient: 'from-pink-400 to-rose-400',
  },
  seafood: {
    image: '/images/categories/photo-1565680018434-b513d5e5fd47.jpg',
    gradient: 'from-cyan-400 to-blue-500',
  },
  'baby-care': {
    image: '/images/categories/photo-1519689680058-324335c77eba.jpg',
    gradient: 'from-yellow-300 to-amber-400',
  },
}

const fallbackCategories = [
  { id: 'groceries', name: 'Groceries', nameAr: 'بقالة', image: categoryImages.groceries.image },
  { id: 'fruits', name: 'Fruits', nameAr: 'فواكه', image: categoryImages.fruits.image },
  { id: 'vegetables', name: 'Vegetables', nameAr: 'خضروات', image: categoryImages.vegetables.image },
  { id: 'dairy', name: 'Dairy', nameAr: 'ألبان', image: categoryImages.dairy.image },
  { id: 'bakery', name: 'Bakery', nameAr: 'مخبوزات', image: categoryImages.bakery.image },
  { id: 'meat', name: 'Meat', nameAr: 'لحوم', image: categoryImages.meat.image },
  { id: 'frozen', name: 'Frozen', nameAr: 'مجمدات', image: categoryImages.frozen.image },
  { id: 'beverages', name: 'Beverages', nameAr: 'مشروبات', image: categoryImages.beverages.image },
  { id: 'personal-care', name: 'Personal Care', nameAr: 'عناية شخصية', image: categoryImages['personal-care'].image },
  { id: 'cleaning', name: 'Cleaning', nameAr: 'منظفات', image: categoryImages.cleaning.image },
  { id: 'snacks', name: 'Snacks', nameAr: 'وجبات خفيفة', image: categoryImages.snacks.image },
  { id: 'pharmacy', name: 'Pharmacy', nameAr: 'صيدلية', image: categoryImages.pharmacy.image },
  { id: 'seafood', name: 'Seafood', nameAr: 'المأكولات البحرية', image: categoryImages.seafood.image },
  { id: 'beauty', name: 'Beauty', nameAr: 'الجمال', image: categoryImages.beauty.image },
  { id: 'electronics', name: 'Electronics', nameAr: 'الإلكترونيات', image: categoryImages.electronics.image },
  { id: 'baby-care', name: 'Baby Care', nameAr: 'العناية بالطفل', image: categoryImages['baby-care'].image },
]

export default function CategoriesSection() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const { data: categories, isLoading, isError } = useCategories()

  const defaultCategoryImage = '/images/grocery-category.jpg'
  const defaultGradient = 'from-orange-400 to-amber-500'

  const displayCategories = isError || !categories || categories.length === 0
    ? fallbackCategories
    : categories.map((cat) => {
        const key = cat.slug || cat.id || ''
        const imgConfig = categoryImages[key] || { image: defaultCategoryImage, gradient: defaultGradient }
        return {
          ...cat,
          image: imgConfig.image,
          gradient: imgConfig.gradient,
        }
      })

  if (isLoading) {
    return (
      <section className="py-4 px-4 md:px-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="flex-shrink-0 flex flex-col items-center gap-2"
              >
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-200 rounded-2xl animate-pulse" />
                <div className="w-12 h-3 bg-gray-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-4 px-4 md:px-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {displayCategories.map((cat, index) => (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              whileHover={{ y: -6, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/products?category=${cat.id}`)}
              className="flex-shrink-0 flex flex-col items-center gap-2 cursor-pointer group"
            >
              {/* 3D Card with real photo */}
              <div
                className="relative w-20 h-20 md:w-24 md:h-24 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                style={{
                  transform: 'perspective(200px) rotateX(5deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Real photographic image */}
                <img
                  src={(cat as any).image || categoryImages.groceries.image}
                  alt={getDisplayName(cat, lang)}
                  className="w-full h-full object-cover"
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    if (e.currentTarget.src !== defaultCategoryImage) {
                      e.currentTarget.src = defaultCategoryImage
                    }
                  }}
                />
                {/* Gradient overlay for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                {/* 3D shine effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <span className="text-xs font-semibold text-gray-700 whitespace-nowrap group-hover:text-amber-600 transition-colors">
                {getDisplayName(cat, lang)}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
