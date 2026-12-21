import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, User, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { api } from '../../lib/api'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((state) => state.login)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  // Check if admin login
  const isAdminLogin = location.pathname === '/admin/login'

  // Local demo login (no backend needed)
  const handleLocalDemoLogin = (type: 'user' | 'admin') => {
    const demoUser = type === 'admin' 
      ? {
          id: 'admin-1',
          email: 'admin@skeystore.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin' as const,
          avatar: undefined,
          phone: '+1234567890',
        }
      : {
          id: 'user-1',
          email: 'user@skeystore.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'customer' as const,
          avatar: undefined,
          phone: '+251911000000',
        }
    
    const demoToken = 'demo-token-' + Date.now()
    
    login(demoUser, demoToken)
    toast.success(`Welcome back, ${demoUser.firstName}!`)
    
    if (type === 'admin') {
      navigate('/admin')
    } else {
      navigate('/')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields')
      return
    }

    setIsLoading(true)
    try {
      const response = await api.post('/auth/login', formData)
      const { user, token } = response.data.data
      login(user, token)
      toast.success(`Welcome back, ${user.firstName}!`)
      
      // Redirect based on role
      if (user.role === 'admin' || user.role === 'super_admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (error: any) {
      console.error('Login error:', error.response?.data || error.message)
      
      // If server is offline, use local demo login
      if (!error.response) {
        toast.error('Server offline. Using demo mode...')
        if (formData.email === 'admin@skeystore.com' && formData.password === 'admin123') {
          handleLocalDemoLogin('admin')
          return
        } else if (formData.email === 'user@skeystore.com' && formData.password === 'user123') {
          handleLocalDemoLogin('user')
          return
        }
      }
      
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  // Quick login as demo user
  const handleDemoLogin = async (type: 'user' | 'admin') => {
    setIsLoading(true)
    const demoCredentials = type === 'admin' 
      ? { email: 'admin@skeystore.com', password: 'admin123' }
      : { email: 'user@skeystore.com', password: 'user123' }
    
    setFormData(demoCredentials)
    
    try {
      const response = await api.post('/auth/login', demoCredentials)
      const { user, token } = response.data.data
      login(user, token)
      toast.success(`Welcome back, ${user.firstName}!`)
      
      if (user.role === 'admin' || user.role === 'super_admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (error: any) {
      console.error('Demo login error:', error.response?.data || error.message)
      
      // Fallback to local demo login
      toast.success('Using demo mode (server offline)')
      handleLocalDemoLogin(type)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            {isAdminLogin ? (
              <ShieldCheck className="w-8 h-8 text-white" />
            ) : (
              <span className="text-white font-bold text-2xl">S</span>
            )}
          </div>
          <h1 className="text-2xl font-bold">
            {isAdminLogin ? 'Admin Login' : 'Welcome Back'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isAdminLogin ? 'Sign in to admin dashboard' : 'Sign in to your account'}
          </p>
        </div>

        {/* Quick Login Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => handleDemoLogin('user')}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-green-50 text-green-700 rounded-xl border border-green-200 hover:bg-green-100 transition-colors text-sm font-medium"
          >
            <User className="w-4 h-4" />
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Demo User'}
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin('admin')}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-purple-50 text-purple-700 rounded-xl border border-purple-200 hover:bg-purple-100 transition-colors text-sm font-medium"
          >
            <ShieldCheck className="w-4 h-4" />
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Demo Admin'}
          </button>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">or sign in with email</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-12 py-3 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-border" />
              <span className="text-muted-foreground">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {!isAdminLogin && (
          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">
              Create one
            </Link>
          </p>
        )}

        {isAdminLogin && (
          <p className="text-center text-sm text-muted-foreground mt-6">
            <Link to="/login" className="text-primary font-medium hover:underline">
              Back to customer login
            </Link>
          </p>
        )}

        {/* Login Tips */}
        <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-200">
          <h4 className="text-sm font-semibold text-amber-800 mb-2">Quick Access Tips:</h4>
          <ul className="text-xs text-amber-700 space-y-1">
            <li>• Click <strong>Demo User</strong> to browse as a customer</li>
            <li>• Click <strong>Demo Admin</strong> to access the admin dashboard</li>
            <li>• Or use email: <strong>admin@skeystore.com</strong> / password: <strong>admin123</strong></li>
            <li>• Works even if server is offline!</li>
          </ul>
        </div>
      </motion.div>
    </div>
  )
}
