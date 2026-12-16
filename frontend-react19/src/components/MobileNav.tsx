import { Link, useLocation } from 'react-router-dom'
import { Home, ShoppingBag, ShoppingCart, User } from 'lucide-react'
import { useCartStore } from '../stores/cartStore'
import { useLanguage } from '../contexts/LanguageContext'

export default function MobileNav() {
  const location = useLocation()
  const cartItemsCount = useCartStore((state) => state.items.length)
  const { t } = useLanguage()

  const navItems = [
    { path: '/', icon: Home, label: t('common.home') },
    { path: '/products', icon: ShoppingBag, label: t('common.shop') },
    { path: '/cart', icon: ShoppingCart, label: t('common.cart'), badge: cartItemsCount },
    { path: '/profile', icon: User, label: t('common.profile') },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div className="relative">
                <item.icon className="w-5 h-5" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
