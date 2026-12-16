import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  CreditCard,
  Crown,
  Grid3X3,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  Ticket,
  Truck,
  UserCog,
  Users,
  Warehouse,
  X
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface MenuItem {
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: number;
}

interface AdminSidebarProps {
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export default function AdminSidebar({ isMobileOpen, onMobileClose }: AdminSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { t } = useLanguage();

  const menuItems: MenuItem[] = [
    { label: t('admin.sidebar.dashboard'), icon: LayoutDashboard, path: '/admin' },
    { label: t('admin.sidebar.orders'), icon: ShoppingBag, path: '/admin/orders' },
    { label: t('admin.sidebar.products'), icon: Package, path: '/admin/products' },
    { label: t('admin.sidebar.categories'), icon: Grid3X3, path: '/admin/categories' },
    { label: t('admin.sidebar.inventory'), icon: Warehouse, path: '/admin/inventory' },
    { label: t('admin.sidebar.warehouses'), icon: Building2, path: '/admin/warehouses' },
    { label: t('admin.sidebar.customers'), icon: Users, path: '/admin/customers' },
    { label: t('admin.sidebar.deliveryPartners'), icon: Truck, path: '/admin/delivery-partners' },
    { label: t('admin.sidebar.marketing'), icon: Megaphone, path: '/admin/marketing' },
    { label: t('admin.sidebar.coupons'), icon: Ticket, path: '/admin/coupons' },
    { label: t('admin.sidebar.membership'), icon: Crown, path: '/admin/membership' },
    { label: t('admin.sidebar.payments'), icon: CreditCard, path: '/admin/payments' },
    { label: t('admin.sidebar.reports'), icon: BarChart3, path: '/admin/reports' },
    { label: t('admin.sidebar.notifications'), icon: Bell, path: '/admin/notifications' },
    { label: t('admin.sidebar.support'), icon: MessageSquare, path: '/admin/support' },
    { label: t('admin.sidebar.employees'), icon: UserCog, path: '/admin/employees' },
    { label: t('admin.sidebar.roles'), icon: Shield, path: '/admin/roles' },
    { label: t('admin.sidebar.settings'), icon: Settings, path: '/admin/settings' },
  ];

  const activeItem = menuItems.find(item => location.pathname === item.path)?.label || t('admin.sidebar.dashboard');

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onMobileClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: isMobileOpen ? 0 : '-100%',
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 h-full w-[260px] bg-white border-l border-gray-200 z-50 flex flex-col lg:translate-x-0 lg:static lg:h-screen"
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-lg font-bold text-black">
              SKEY STORE
            </span>
          </div>
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1 hover:bg-gray-100 rounded-md"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Hamburger menu icon */}
        <div className="px-5 py-3">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto px-3 pb-4 scrollbar-thin scrollbar-thumb-gray-200">
          <ul className="space-y-0.5">
            {menuItems.map((item) => {
              const isActive = activeItem === item.label;
              const Icon = item.icon;

              return (
                <li key={item.label}>
                  <button
                    onClick={() => {
                      navigate(item.path);
                      onMobileClose();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-yellow-400/90 text-black shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-black' : 'text-gray-500'}`} />
                    <span className="flex-1 text-right">{item.label}</span>
                    {item.badge && (
                      <span className={`min-w-[20px] h-5 flex items-center justify-center rounded-full text-xs font-semibold px-1.5 ${
                        isActive
                          ? 'bg-black/20 text-black'
                          : 'bg-red-500 text-white'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Profile Card */}
        <div className="px-3 pb-4 border-t border-gray-100">
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                A
              </div>
              <div className="flex-1 text-right min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">Admin User</p>
                <p className="text-xs text-gray-500 truncate">Super Admin</p>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-full right-0 left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10"
                >
                  <button className="w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Profile
                  </button>
                  <button className="w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Account Settings
                  </button>
                  <div className="border-t border-gray-100 my-1" />
                  <button className="w-full text-right px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                    Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
