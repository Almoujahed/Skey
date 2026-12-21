import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, ArrowRight, ExternalLink, MapPin, Sparkles } from 'lucide-react'
import { popularProducts } from '../../data/products100'
import { useLanguage } from '../../contexts/LanguageContext'
import { getDisplayName } from '../../lib/i18nHelpers'

export default function HeroSection() {
  const navigate = useNavigate()
  const { lang, t } = useLanguage()
  const [currentIndex, setCurrentIndex] = useState(0)

  // Auto-rotate every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % popularProducts.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index)
  }, [])

  const handleShopNow = () => {
    navigate('/products')
  }

  const handleSeeOffers = () => {
    navigate('/offers')
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  }

  const floatVariants = {
    animate: {
      y: [0, -10, 0],
      transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
    },
  }

  const pinVariants = {
    animate: {
      y: [0, -6, 0],
      opacity: [0.7, 1, 0.7],
      transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
    },
  }

  const currentProduct = popularProducts[currentIndex]

  return (
    <section
      className="relative w-full overflow-hidden rounded-3xl"
      style={{
        background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 40%, #fed7aa 70%, #fecaca 100%)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-10 md:flex-row md:px-12 md:py-14">
        {/* Left Content */}
        <motion.div
          className="z-10 flex w-full flex-col items-start text-left md:w-1/2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm"
          >
            <span className="flex items-center gap-1 rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-black">
              <Zap className="h-3 w-3 fill-current" />
              {t('home.min')} 10
            </span>
            <span className="text-sm font-medium text-gray-700">
              {t('home.deliveryIn')}
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="mb-4 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-5xl lg:text-6xl"
          >
            {t('home.heroTitleStart')}{' '}
            <span className="text-amber-500">{t('home.heroTitleEnd')}</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            className="mb-8 max-w-lg text-base leading-relaxed text-gray-600 md:text-lg"
          >
            {t('home.heroSubtitle')}
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-4"
          >
            <button 
              onClick={handleSeeOffers}
              className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50"
            >
              {t('common.seeOffers')}
              <ExternalLink className="h-4 w-4" />
            </button>

            <button 
              onClick={handleShopNow}
              className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-amber-600"
            >
              {t('common.shopNow')}
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </motion.div>

        {/* Right Illustration - Grocery Bag with Rotating Products */}
        <motion.div
          className="relative mt-8 flex w-full items-center justify-center md:mt-0 md:w-1/2"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          {/* Floating location pins */}
          <motion.div
            className="absolute left-4 top-4 text-amber-500 md:left-8 md:top-8"
            variants={pinVariants}
            animate="animate"
          >
            <MapPin className="h-6 w-6 fill-current opacity-70 md:h-8 md:w-8" />
          </motion.div>
          <motion.div
            className="absolute bottom-8 left-0 text-amber-500 md:bottom-12 md:left-4"
            variants={pinVariants}
            animate="animate"
            style={{ animationDelay: '0.5s' }}
          >
            <MapPin className="h-5 w-5 fill-current opacity-60 md:h-6 md:w-6" />
          </motion.div>
          <motion.div
            className="absolute right-4 top-12 text-amber-500 md:right-8 md:top-16"
            variants={pinVariants}
            animate="animate"
            style={{ animationDelay: '1s' }}
          >
            <MapPin className="h-5 w-5 fill-current opacity-60 md:h-6 md:w-6" />
          </motion.div>

          {/* Scooter background */}
          <div className="absolute bottom-6 right-6 text-6xl opacity-20 md:text-8xl">
            🛵
          </div>

          {/* Grocery bag composition */}
          <motion.div
            className="relative"
            variants={floatVariants}
            animate="animate"
          >
            {/* Bag body */}
            <div
              className="relative flex h-80 w-72 flex-col items-center rounded-[2.5rem] shadow-2xl md:h-[28rem] md:w-96"
              style={{
                background: 'linear-gradient(145deg, #fb923c 0%, #f97316 50%, #ef4444 100%)',
              }}
            >
              {/* Bag handle */}
              <div className="absolute -top-5 left-1/2 h-8 w-32 -translate-x-1/2 rounded-t-full border-4 border-orange-700 bg-transparent md:w-40" />

              {/* SKEY STORE logo */}
              <span className="mb-1 mt-3 text-xl font-extrabold tracking-tight text-white md:text-2xl drop-shadow-sm">
                SKEY STORE
              </span>

              {/* Popular Products label */}
              <div className="mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-white md:text-xs drop-shadow-sm">
                  {t('home.popularProducts')}
                </span>
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/90 text-[8px] font-bold text-orange-600 md:h-5 md:w-5 md:text-[10px]">
                  {popularProducts.length}
                </span>
              </div>

              {/* Main Product Display Area with thumbnails */}
              <div className="relative mx-3 mb-2 flex flex-1 flex-col items-center overflow-hidden rounded-2xl bg-white/90 shadow-inner md:mx-5 md:mb-3">
                {/* Top: Current Featured Product */}
                <div className="w-full px-3 pt-3 md:px-4 md:pt-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentProduct.id}
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20, scale: 0.9 }}
                      transition={{ duration: 0.5, ease: 'easeInOut' }}
                      className="flex flex-col items-center"
                    >
                      {/* Product Image */}
                      <div className="relative mb-1.5 h-24 w-24 overflow-hidden rounded-xl shadow-lg md:h-32 md:w-32">
                        <img
                          src={currentProduct.image}
                          alt={getDisplayName(currentProduct, lang)}
                          className="h-full w-full object-cover"
                          loading="eager"
                          decoding="async"
                          onError={(e) => {
                            if (e.currentTarget.src !== '/images/burger-hero.jpg') {
                              e.currentTarget.src = '/images/burger-hero.jpg'
                            }
                          }}
                        />
                        {/* Sale badge */}
                        <div className="absolute left-1 top-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[8px] font-bold text-white md:text-[10px]">
                          SALE
                        </div>
                      </div>

                      {/* Product Name */}
                      <h3 className="mb-0.5 text-center text-sm font-bold text-gray-800 md:text-base">
                        {getDisplayName(currentProduct, lang)}
                      </h3>

                      {/* Price */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-base font-extrabold text-amber-600 md:text-lg">
                          ${(currentProduct.price * 0.9).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-gray-400 line-through">
                          ${currentProduct.price.toFixed(2)}
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Bottom: Product Thumbnails Grid */}
                <div className="w-full px-2 pb-2 md:px-3 md:pb-3">
                  <div className="grid grid-cols-5 gap-1 md:gap-1.5">
                    {popularProducts.slice(0, 10).map((product, index) => (
                      <motion.button
                        key={product.id}
                        onClick={() => goToSlide(index)}
                        className={`group relative flex flex-col items-center rounded-lg p-1 transition-all duration-300 ${
                          index === currentIndex
                            ? 'bg-amber-100 ring-2 ring-amber-500 shadow-md'
                            : 'bg-white/50 hover:bg-white hover:shadow-sm'
                        }`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {/* Thumbnail Image */}
                        <div className={`relative overflow-hidden rounded-md ${
                          index === currentIndex ? 'h-10 w-10 md:h-12 md:w-12' : 'h-8 w-8 md:h-10 md:w-10'
                        } transition-all duration-300`}>
                          <img
                            src={product.image}
                            alt={getDisplayName(product, lang)}
                            className="h-full w-full object-cover"
                            loading="eager"
                            decoding="async"
                            onError={(e) => {
                              if (e.currentTarget.src !== '/images/burger-hero.jpg') {
                                e.currentTarget.src = '/images/burger-hero.jpg'
                              }
                            }}
                          />
                          {index === currentIndex && (
                            <motion.div
                              layoutId="activeGlow"
                              className="absolute inset-0 rounded-md border-2 border-amber-500"
                            />
                          )}
                        </div>
                        
                        {/* Product Name - Small */}
                        <span className={`mt-0.5 text-center text-[8px] font-medium leading-tight md:text-[9px] ${
                          index === currentIndex ? 'text-amber-700 font-bold' : 'text-gray-600'
                        }`}>
                          {(() => {
                            const name = getDisplayName(product, lang)
                            return name.length > 8 ? name.slice(0, 8) + '..' : name
                          })()}
                        </span>

                        {/* Active indicator dot */}
                        {index === currentIndex && (
                          <motion.div
                            layoutId="activeDot"
                            className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-amber-600"
                          />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-2 h-1 w-48 overflow-hidden rounded-full bg-amber-700/20 md:w-60">
                <motion.div
                  className="h-full rounded-full bg-amber-700"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 8, ease: 'linear' }}
                  key={currentIndex}
                />
              </div>
            </div>

            {/* Decorative shadow under bag */}
            <div className="absolute -bottom-4 left-1/2 h-4 w-52 -translate-x-1/2 rounded-full bg-black/10 blur-md md:w-64" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
