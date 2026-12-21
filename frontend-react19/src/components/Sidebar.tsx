import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import {
  Home,
  LayoutGrid,
  ShoppingBasket,
  Apple,
  Salad,
  Milk,
  Croissant,
  Beef,
  Fish,
  Snowflake,
  Wine,
  Cookie,
  Bath,
  SprayCanIcon,
  Pill,
  Baby,
  Monitor,
  Percent,
  ClipboardList,
  Truck,
  Wallet,
  Ticket,
  Heart,
  Headset,
  Settings,
} from 'lucide-react'

interface SidebarItem {
  labelKey: string
  icon: React.ElementType
  path: string
}

const sidebarItems: SidebarItem[] = [
  { labelKey: 'common.home', icon: Home, path: '/' },
  { labelKey: 'common.categories', icon: LayoutGrid, path: '/products' },
  { labelKey: 'common.groceries', icon: ShoppingBasket, path: '/products?category=groceries' },
  { labelKey: 'common.fruits', icon: Apple, path: '/products?category=fruits' },
  { labelKey: 'common.vegetables', icon: Salad, path: '/products?category=vegetables' },
  { labelKey: 'common.dairy', icon: Milk, path: '/products?category=dairy' },
  { labelKey: 'common.bakery', icon: Croissant, path: '/products?category=bakery' },
  { labelKey: 'common.meat', icon: Beef, path: '/products?category=meat' },
  { labelKey: 'common.seafood', icon: Fish, path: '/products?category=seafood' },
  { labelKey: 'common.frozen', icon: Snowflake, path: '/products?category=frozen' },
  { labelKey: 'common.beverages', icon: Wine, path: '/products?category=beverages' },
  { labelKey: 'common.snacks', icon: Cookie, path: '/products?category=snacks' },
  { labelKey: 'common.personalCare', icon: Bath, path: '/products?category=personal-care' },
  { labelKey: 'common.beauty', icon: SprayCanIcon, path: '/products?category=beauty' },
  { labelKey: 'common.pharmacy', icon: Pill, path: '/products?category=pharmacy' },
  { labelKey: 'common.babyCare', icon: Baby, path: '/products?category=baby-care' },
  { labelKey: 'common.electronics', icon: Monitor, path: '/products?category=electronics' },
  { labelKey: 'common.offers', icon: Percent, path: '/offers' },
  { labelKey: 'common.orders', icon: ClipboardList, path: '/orders' },
  { labelKey: 'common.trackOrder', icon: Truck, path: '/orders' },
  { labelKey: 'common.wallet', icon: Wallet, path: '/profile' },
  { labelKey: 'common.coupons', icon: Ticket, path: '/profile' },
  { labelKey: 'common.wishlist', icon: Heart, path: '/wishlist' },
  { labelKey: 'common.support', icon: Headset, path: '/profile' },
  { labelKey: 'common.settings', icon: Settings, path: '/profile' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { lang, t } = useLanguage()
  
  // Find active index based on current path
  const getActiveIndex = () => {
    const currentPath = location.pathname + location.search
    const index = sidebarItems.findIndex(item => item.path === currentPath)
    return index >= 0 ? index : 0
  }
  
  const [activeIndex, setActiveIndex] = useState(getActiveIndex)

  const handleClick = (index: number, path: string) => {
    setActiveIndex(index)
    navigate(path)
  }

  return (
    <aside
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="w-[220px] bg-white border-l border-gray-100 flex flex-col overflow-y-auto h-full"
    >
      <nav className="flex flex-col py-2">
        {sidebarItems.map((item, index) => {
          const Icon = item.icon
          const isActive = index === activeIndex

          return (
            <button
              key={index}
              onClick={() => handleClick(index, item.path)}
              className={`
                flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-colors duration-200
                ${
                  isActive
                    ? 'bg-yellow-400 text-gray-900'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">{t(item.labelKey)}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
