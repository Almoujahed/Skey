import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useOffers } from '../../hooks/useProducts'
import HeroSection from './HeroSection'
import CategoriesSection from './CategoriesSection'
import FeaturesSection from './FeaturesSection'
import OffersSection from './OffersSection'
import FeaturedProductsSection from './FeaturedProductsSection'
import { useLanguage } from '../../contexts/LanguageContext'

export default function HomePage() {
  const { lang, t } = useLanguage()
  const { data: offersData } = useOffers()
  const offerIds = new Set((offersData?.items || []).map((p) => p.id))

  return (
    <div className="space-y-4 pb-12" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Hero Section */}
      <section className="px-4 md:px-6 pt-4">
        <HeroSection />
      </section>

      {/* Categories */}
      <CategoriesSection />

      {/* Features */}
      <FeaturesSection />

      {/* Offers */}
      <OffersSection />

      {/* Featured Products */}
      <FeaturedProductsSection excludeIds={offerIds} />

      {/* Bottom Quick Links */}
      <section className="px-4 md:px-8" dir="rtl">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { icon: '📍', label: t('common.trackOrder'), color: 'bg-red-50' },
              { icon: '💰', label: t('common.wallet'), color: 'bg-amber-50' },
              { icon: '🎟️', label: t('common.coupons'), color: 'bg-orange-50' },
              { icon: '❤️', label: t('common.wishlist'), color: 'bg-pink-50' },
              { icon: '🎧', label: t('common.support'), color: 'bg-blue-50' },
              { icon: '⚙️', label: t('common.settings'), color: 'bg-gray-50' },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className={`${item.color} rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer hover:shadow-md transition-shadow`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="text-xs font-medium text-gray-700 text-center">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-4 md:px-8" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4"
          >
            <div>
              <h3 className="text-white font-bold text-lg md:text-xl mb-1">
                {t('home.ctaTitle')}
              </h3>
              <p className="text-green-100 text-sm">
                {t('home.ctaSubtitle')}
              </p>
            </div>
            <button className="bg-white text-green-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-green-50 transition-colors flex items-center gap-2">
              {t('common.shopNow')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
