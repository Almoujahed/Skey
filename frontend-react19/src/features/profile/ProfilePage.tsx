
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  User, Mail, Phone, MapPin, Package, Heart, CreditCard,
  Bell, Settings, LogOut, ChevronRight, Edit3
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

export default function ProfilePage() {
  const { user, logout } = useAuthStore()
  

  const menuItems = [
    { id: 'orders', label: 'My Orders', icon: Package, href: '/orders', badge: 2 },
    { id: 'addresses', label: 'Addresses', icon: MapPin, href: '/addresses' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, href: '#' },
    { id: 'payments', label: 'Payment Methods', icon: CreditCard, href: '#' },
    { id: 'notifications', label: 'Notifications', icon: Bell, href: '#', badge: 5 },
    { id: 'settings', label: 'Settings', icon: Settings, href: '#' },
  ]

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Profile Header */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{user?.firstName} {user?.lastName}</h1>
              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {user?.email}
                </span>
                {user?.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    {user.phone}
                  </span>
                )}
              </div>
            </div>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.href}
              className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-soft transition-all group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <span className="font-medium">{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 bg-primary text-white text-xs font-bold rounded-full">
                  {item.badge}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 p-4 bg-destructive/10 text-destructive rounded-xl border border-destructive/20 hover:bg-destructive/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </motion.div>
    </div>
  )
}
