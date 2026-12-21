import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import LoadingScreen from './components/LoadingScreen'
import { useAuthStore } from './stores/authStore'

// Lazy load pages for code splitting
const HomePage = lazy(() => import('./features/home/HomePage'))
const ProductPage = lazy(() => import('./features/products/ProductPage'))
const ProductDetailPage = lazy(() => import('./features/products/ProductDetailPage'))
const CartPage = lazy(() => import('./features/cart/CartPage'))
const CheckoutPage = lazy(() => import('./features/checkout/CheckoutPage'))
const OrdersPage = lazy(() => import('./features/orders/OrdersPage'))
const OrderTrackingPage = lazy(() => import('./features/orders/OrderTrackingPage'))
const OrderDetailPage = lazy(() => import('./features/orders/OrderDetailPage'))
const ProfilePage = lazy(() => import('./features/profile/ProfilePage'))
const AddressesPage = lazy(() => import('./features/profile/AddressesPage'))
const WishlistPage = lazy(() => import('./features/wishlist/WishlistPage'))
const OffersPage = lazy(() => import('./features/offers/OffersPage'))
const CustomerNotificationsPage = lazy(() => import('./features/notifications/NotificationsPage'))
const LoginPage = lazy(() => import('./features/auth/LoginPage'))
const RegisterPage = lazy(() => import('./features/auth/RegisterPage'))
const NotFoundPage = lazy(() => import('./components/NotFoundPage'))

// Admin pages
const AdminPortalPage = lazy(() => import('./features/portal/AdminPortalPage'))
const AdminLayout = lazy(() => import('./features/admin/AdminLayout'))
const DashboardPage = lazy(() => import('./features/admin/DashboardPage'))
const AdminOrdersPage = lazy(() => import('./features/admin/OrdersPage'))
const AdminProductsPage = lazy(() => import('./features/admin/ProductsPage'))
const AdminCategoriesPage = lazy(() => import('./features/admin/CategoriesPage'))
const AdminCustomersPage = lazy(() => import('./features/admin/CustomersPage'))
const AdminInventoryPage = lazy(() => import('./features/admin/InventoryPage'))
const AdminDeliveryPartnersPage = lazy(() => import('./features/admin/DeliveryPartnersPage'))
const WarehousesPage = lazy(() => import('./features/admin/WarehousesPage'))
const MarketingPage = lazy(() => import('./features/admin/MarketingPage'))
const CouponsPage = lazy(() => import('./features/admin/CouponsPage'))
const MembershipPage = lazy(() => import('./features/admin/MembershipPage'))
const PaymentsPage = lazy(() => import('./features/admin/PaymentsPage'))
const ReportsPage = lazy(() => import('./features/admin/ReportsPage'))
const AdminNotificationsPage = lazy(() => import('./features/admin/NotificationsPage'))
const SupportPage = lazy(() => import('./features/admin/SupportPage'))
const EmployeesPage = lazy(() => import('./features/admin/EmployeesPage'))
const RolesPage = lazy(() => import('./features/admin/RolesPage'))
const SettingsPage = lazy(() => import('./features/admin/SettingsPage'))

// Auth Guard Component
function AuthGuard({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) {
  const { isAuthenticated, user } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (requireAdmin && user?.role !== 'admin' && user?.role !== 'super_admin') {
    return <Navigate to="/" replace />
  }
  
  return <>{children}</>
}

// Guest Guard (redirect authenticated users)
function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()
  
  if (isAuthenticated) {
    // Allow non-admin users to reach /admin/login so they can switch to an admin account
    if (location.pathname === '/admin/login' && user?.role !== 'admin' && user?.role !== 'super_admin') {
      return <>{children}</>
    }
    if (user?.role === 'admin' || user?.role === 'super_admin') {
      return <Navigate to="/admin" replace />
    }
    return <Navigate to="/" replace />
  }
  
  return <>{children}</>
}

function AdminPortalRoute() {
  const { isAuthenticated, user } = useAuthStore()

  if (isAuthenticated && (user?.role === 'admin' || user?.role === 'super_admin')) {
    return <Navigate to="/admin" replace />
  }

  return <AdminPortalPage />
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <Suspense fallback={<LoadingScreen />}>
          <Routes location={location}>
            {/* Customer Routes */}
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="products" element={<ProductPage />} />
              <Route path="products/:slug" element={<ProductDetailPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={<AuthGuard><CheckoutPage /></AuthGuard>} />
              <Route path="orders" element={<AuthGuard><OrdersPage /></AuthGuard>} />
              <Route path="orders/:id/tracking" element={<AuthGuard><OrderTrackingPage /></AuthGuard>} />
              <Route path="orders/:id" element={<AuthGuard><OrderDetailPage /></AuthGuard>} />
              <Route path="profile" element={<AuthGuard><ProfilePage /></AuthGuard>} />
              <Route path="addresses" element={<AuthGuard><AddressesPage /></AuthGuard>} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="offers" element={<OffersPage />} />
              <Route path="notifications" element={<AuthGuard><CustomerNotificationsPage /></AuthGuard>} />
              <Route path="login" element={<GuestGuard><LoginPage /></GuestGuard>} />
              <Route path="register" element={<GuestGuard><RegisterPage /></GuestGuard>} />
            </Route>

            {/* Public Admin Portal */}
            <Route path="/portal" element={<AdminPortalPage />} />
            <Route path="/portal/admin" element={<AdminPortalRoute />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AuthGuard requireAdmin><AdminLayout /></AuthGuard>}>
              <Route index element={<DashboardPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="delivery-partners" element={<AdminDeliveryPartnersPage />} />
              <Route path="warehouses" element={<WarehousesPage />} />
              <Route path="marketing" element={<MarketingPage />} />
              <Route path="coupons" element={<CouponsPage />} />
              <Route path="membership" element={<MembershipPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="notifications" element={<AdminNotificationsPage />} />
              <Route path="support" element={<SupportPage />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="roles" element={<RolesPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="/admin/login" element={<GuestGuard><LoginPage /></GuestGuard>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  return <AnimatedRoutes />
}
