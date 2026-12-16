import { motion } from 'framer-motion'
import { useLanguage } from '../../contexts/LanguageContext'

export default function FeaturesSection() {
  const { lang, t } = useLanguage()

  const features = [
    {
      id: 1,
      titleKey: 'home.feature1Title',
      subtitleKey: 'home.feature1Subtitle',
      emoji: '🛵',
      color: '#10b981',
      bgColor: '#ecfdf5',
    },
    {
      id: 2,
      titleKey: 'home.feature2Title',
      subtitleKey: 'home.feature2Subtitle',
      emoji: '🌿',
      color: '#22c55e',
      bgColor: '#f0fdf4',
    },
    {
      id: 3,
      titleKey: 'home.feature3Title',
      subtitleKey: 'home.feature3Subtitle',
      emoji: '📦',
      color: '#f59e0b',
      bgColor: '#fffbeb',
    },
    {
      id: 4,
      titleKey: 'home.feature4Title',
      subtitleKey: 'home.feature4Subtitle',
      emoji: '🛡️',
      color: '#3b82f6',
      bgColor: '#eff6ff',
    },
  ]

  return (
    <section className="py-4 px-4 md:px-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              whileHover={{ y: -2 }}
              className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-50 flex items-center gap-3"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl"
                style={{ backgroundColor: feature.bgColor }}
              >
                {feature.emoji}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-800">
                  {t(feature.titleKey)}
                </span>
                <span className="text-xs text-gray-500">{t(feature.subtitleKey)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
