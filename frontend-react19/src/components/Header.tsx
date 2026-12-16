import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCartStore } from '../stores/cartStore'
import { useWishlistStore } from '../stores/wishlistStore'
import { useOffers } from '../hooks/useProducts'
import { useUnreadNotificationsCount } from '../hooks/useNotifications'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  ShoppingCart,
  Heart,
  Tag,
  Bell,
  MapPin,
  ChevronDown,
  Zap,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { getAdminPortalTarget } from '../utils/adminPortal'
import { useLanguage } from '../contexts/LanguageContext'

const ETHIOPIA_CITIES = [
  'Addis Ababa',
  'Dire Dawa',
  'Mekelle',
  'Gondar',
  'Bahir Dar',
  'Hawassa',
  'Adama',
  'Jimma',
  'Dessie',
  'Jijiga',
  'Shashamane',
  'Bishoftu',
  'Arba Minch',
  'Harar',
  'Nekemte',
  'Debre Markos',
  'Sodo',
  'Hosaena',
  'Ambo',
  'Wolaita Sodo',
]

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [selectedCity, setSelectedCity] = useState('Addis Ababa')
  const [showCityDropdown, setShowCityDropdown] = useState(false)
  const [citySearch, setCitySearch] = useState('')
  const cityDropdownRef = useRef<HTMLDivElement>(null)

  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false)
  const langDropdownRef = useRef<HTMLDivElement>(null)
  const { lang, setLang, t } = useLanguage()

  const filteredCities = ETHIOPIA_CITIES.filter((city) =>
    city.toLowerCase().includes(citySearch.toLowerCase())
  )

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        cityDropdownRef.current &&
        !cityDropdownRef.current.contains(event.target as Node)
      ) {
        setShowCityDropdown(false)
        setCitySearch('')
      }
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLangDropdownOpen(false)
      }
    }

    if (showCityDropdown || isLangDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showCityDropdown, isLangDropdownOpen])

  const handleCitySelect = (city: string) => {
    setSelectedCity(city)
    setShowCityDropdown(false)
    setCitySearch('')
  }

  const cartItems = useCartStore((state) => state.items)
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const wishlistItems = useWishlistStore((state) => state.items)
  const wishlistCount = wishlistItems.length
  const { data: offersData } = useOffers()
  const { data: unreadNotificationsData } = useUnreadNotificationsCount()
  const { user, isAuthenticated } = useAuthStore()
  const offersCount = offersData?.total || 0
  const notificationsCount = isAuthenticated ? unreadNotificationsData || 0 : 0
  const adminPortalHref = getAdminPortalTarget(user)

  const navItems = [
    {
      icon: ShoppingCart,
      label: t('common.cart'),
      badge: cartCount,
      href: '/cart',
      color: 'text-orange-500',
    },
    {
      icon: Heart,
      label: t('common.wishlist'),
      badge: wishlistCount,
      href: '/wishlist',
      color: 'text-red-500',
    },
    {
      icon: Tag,
      label: t('common.offers'),
      badge: offersCount,
      href: '/offers',
      color: 'text-green-500',
    },
    {
      icon: Bell,
      label: t('common.notifications'),
      badge: notificationsCount,
      href: '/notifications',
      color: 'text-blue-500',
    },
  ]

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white border-b border-gray-100"
    >
      {/* Main Header Content */}
      <div className="container mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16 gap-2 lg:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-green-500 rounded-xl" />
              <Zap className="relative w-5 h-5 text-white fill-white" strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-gray-900">
              SKEY <span className="text-orange-600">STORE</span>
            </span>
          </Link>

          {/* Center Icons - Desktop */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
              >
                <Link
                  to={item.href}
                  className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors group relative"
                >
                  <div className="relative">
                    <item.icon
                      className={`w-5 h-5 ${item.color} group-hover:scale-110 transition-transform`}
                      strokeWidth={2}
                    />
                    {item.badge > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                        className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-orange-500 text-white text-[10px] font-bold rounded-full border-2 border-white"
                      >
                        {item.badge}
                      </motion.span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-gray-600">
                    {item.label}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Search Bar */}
          <motion.div
            className="flex-1 max-w-lg mx-2 lg:mx-4"
            animate={{ scale: isSearchFocused ? 1.02 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className={`relative flex items-center bg-gray-50 rounded-full border transition-all duration-200 ${
                isSearchFocused
                  ? 'border-orange-400 bg-white shadow-md ring-2 ring-orange-100'
                  : 'border-transparent hover:bg-gray-100'
              }`}
            >
              <Search
                className="absolute left-3 w-4 h-4 text-gray-400"
              />
              <input
                type="text"
                placeholder={t('common.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full pl-9 pr-4 py-2.5 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none text-left"
              />
            </div>
          </motion.div>

          {/* Right Side - Location & User */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* Location */}
            <div className="relative" ref={cityDropdownRef}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowCityDropdown(!showCityDropdown)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <MapPin className="w-4 h-4 text-orange-500" strokeWidth={2.5} />
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-gray-500 leading-none">{t('common.locationDeliverTo')}</span>
                  <span className="text-xs font-bold text-gray-900 leading-tight flex items-center gap-0.5">
                    {selectedCity}
                    <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${showCityDropdown ? 'rotate-180' : ''}`} />
                  </span>
                </div>
              </motion.button>

              <AnimatePresence>
                {showCityDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50"
                  >
                    <div className="p-3 border-b border-gray-100">
                      <p className="text-xs font-semibold text-gray-500 mb-2">Deliver to:</p>
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search city..."
                          value={citySearch}
                          onChange={(e) => setCitySearch(e.target.value)}
                          className="w-full pl-8 pr-8 py-1.5 bg-gray-50 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                          autoFocus
                        />
                        {citySearch && (
                          <button
                            onClick={() => setCitySearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2"
                          >
                            <X className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {filteredCities.length > 0 ? (
                        filteredCities.map((city) => (
                          <button
                            key={city}
                            onClick={() => handleCitySelect(city)}
                            className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                              city === selectedCity
                                ? 'bg-green-50 text-green-700 font-semibold'
                                : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {city}
                          </button>
                        ))
                      ) : (
                        <div className="px-3 py-4 text-sm text-gray-400 text-center">
                          No cities found
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to={adminPortalHref}
              className="hidden xl:inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
            >
              <ShieldCheck className="h-4 w-4" />
              {t('common.adminPortal')}
            </Link>

            {/* Language Selector */}
            <div className="relative" ref={langDropdownRef}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <span className="text-lg">{lang === 'ar' ? '🇸🇦' : '🇺🇸'}</span>
                <span className="text-xs font-bold text-gray-900">
                  {lang === 'ar' ? 'AR' : 'EN'}
                </span>
                <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {isLangDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50"
                  >
                    <button
                      onClick={() => {
                        setLang('ar')
                        setIsLangDropdownOpen(false)
                      }}
                      className={`w-full text-right px-3 py-2 text-sm transition-colors flex items-center gap-2 ${
                        lang === 'ar' ? 'bg-green-50 text-green-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span>🇸🇦</span>
                      العربية
                    </button>
                    <button
                      onClick={() => {
                        setLang('en')
                        setIsLangDropdownOpen(false)
                      }}
                      className={`w-full text-right px-3 py-2 text-sm transition-colors flex items-center gap-2 ${
                        lang === 'en' ? 'bg-green-50 text-green-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span>🇺🇸</span>
                      English
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Avatar */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center border-2 border-orange-200">
                <span className="text-white font-bold text-sm">U</span>
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
            </motion.div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors shrink-0"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-gray-700" />
            ) : (
              <Menu className="w-5 h-5 text-gray-700" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Icons Bar */}
      <div className="lg:hidden border-t border-gray-100">
        <div className="container mx-auto px-3 py-2">
          <div className="flex items-center justify-around">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="flex flex-col items-center gap-0.5 px-2 py-1 relative"
              >
                <div className="relative">
                  <item.icon className={`w-5 h-5 ${item.color}`} strokeWidth={2} />
                  {item.badge > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-0.5 flex items-center justify-center bg-orange-500 text-white text-[9px] font-bold rounded-full border-2 border-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[9px] font-medium text-gray-600">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-gray-100 bg-white overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 space-y-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <MapPin className="w-5 h-5 text-orange-500" strokeWidth={2} />
                <div className="flex flex-col items-start flex-1">
                  <span className="text-xs text-gray-500">{t('common.locationDeliverTo')}</span>
                  <span className="text-sm font-bold text-gray-900">{selectedCity}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </div>
              <Link
                to={adminPortalHref}
                className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-700"
              >
                <ShieldCheck className="h-5 w-5" />
                <div className="flex flex-col items-start flex-1">
                  <span className="text-sm font-bold">{t('common.adminPortal')}</span>
                  <span className="text-xs text-amber-600">{t('common.adminPortal')}</span>
                </div>
              </Link>

              {/* Mobile Language Selector */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <span className="text-xl">{lang === 'ar' ? '🇸🇦' : '🇺🇸'}</span>
                <div className="flex flex-col items-start flex-1">
                  <span className="text-xs text-gray-500">Language / اللغة</span>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => setLang('ar')}
                      className={`px-2 py-1 text-xs rounded-md ${
                        lang === 'ar' ? 'bg-green-500 text-white font-semibold' : 'bg-white text-gray-700 border border-gray-200'
                      }`}
                    >
                      العربية
                    </button>
                    <button
                      onClick={() => setLang('en')}
                      className={`px-2 py-1 text-xs rounded-md ${
                        lang === 'en' ? 'bg-green-500 text-white font-semibold' : 'bg-white text-gray-700 border border-gray-200'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center border-2 border-orange-200">
                  <span className="text-white font-bold text-base">U</span>
                </div>
                <div className="flex flex-col items-start flex-1">
                  <span className="text-sm font-bold text-gray-900">{t('common.profile')}</span>
                  <span className="text-xs text-gray-500">{t('common.profile')}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
