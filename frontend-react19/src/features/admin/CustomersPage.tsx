import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Search,
  ShoppingBag,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useLanguage } from '../../contexts/LanguageContext'

interface Customer {
  id: number
  name: string
  email: string
  phone: string
  avatar: string
  ordersCount: number
  totalSpent: number
  status: 'Active' | 'Inactive'
  joinDate: string
}

export default function CustomersPage() {
  const { lang, t } = useLanguage()
  const [customers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(8)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [showViewModal, setShowViewModal] = useState(false)

  const statusOptions = [
    { value: 'All', label: t('admin.customersPage.all') },
    { value: 'Active', label: t('admin.customersPage.activeStatus') },
    { value: 'Inactive', label: t('admin.customersPage.inactiveStatus') },
  ]

  const formatCustomerDate = (date: string) =>
    new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date))

  const statusLabel = (status: Customer['status']) =>
    status === 'Active' ? t('admin.customersPage.active') : t('admin.customersPage.inactive')

  const filteredCustomers = useMemo(() => {
    let result = [...customers]

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.includes(q)
      )
    }

    if (statusFilter !== 'All') {
      result = result.filter((c) => c.status === statusFilter)
    }

    if (dateFrom) {
      const from = new Date(dateFrom)
      result = result.filter((c) => new Date(c.joinDate) >= from)
    }
    if (dateTo) {
      const to = new Date(dateTo)
      to.setHours(23, 59, 59)
      result = result.filter((c) => new Date(c.joinDate) <= to)
    }

    return result
  }, [search, statusFilter, dateFrom, dateTo, customers])

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage)
  const paginatedCustomers = filteredCustomers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const totalCustomers = customers.length
  const newToday = customers.filter((c) => {
    const today = new Date().toISOString().split('T')[0]
    return c.joinDate === today
  }).length
  const activeCount = customers.filter((c) => c.status === 'Active').length
  const inactiveCount = customers.filter((c) => c.status === 'Inactive').length

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setDateFrom('')
    setDateTo('')
    setCurrentPage(1)
  }

  const hasFilters = search || statusFilter !== 'All' || dateFrom || dateTo

  const stats = [
    { title: t('admin.customersPage.totalCustomers'), value: totalCustomers.toString(), icon: Users, color: 'bg-blue-50 text-blue-600' },
    { title: t('admin.customersPage.todayNew'), value: newToday.toString(), icon: UserPlus, color: 'bg-green-50 text-green-600' },
    { title: t('admin.customersPage.active'), value: activeCount.toString(), icon: UserCheck, color: 'bg-emerald-50 text-emerald-600' },
    { title: t('admin.customersPage.inactive'), value: inactiveCount.toString(), icon: UserX, color: 'bg-gray-50 text-gray-600' },
  ]

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{t('admin.customersPage.title')}</h1>
              <p className="text-gray-500 mt-1 text-sm">
                {t('admin.customersPage.totalCustomers')}: <span className="font-semibold text-gray-900">{filteredCustomers.length}</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">{stat.title}</p>
                    <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', stat.color.split(' ')[0])}>
                    <Icon className={cn('w-5 h-5', stat.color.split(' ')[1])} />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm"
        >
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={t('admin.customersPage.searchPlaceholder')}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative min-w-[150px]">
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="flex gap-2">
              <div className="relative min-w-[150px]">
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full pr-10 pl-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder={t('admin.customersPage.from')}
                />
              </div>
              <div className="relative min-w-[150px]">
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full pr-10 pl-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder={t('admin.customersPage.to')}
                />
              </div>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors whitespace-nowrap"
              >
                {t('admin.customersPage.clearFilters')}
              </button>
            )}
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.customerName')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.customerEmail')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.customerPhone')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.orders')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.totalSpent')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.status')}</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">{t('admin.customersPage.joinDate')}</th>
                  <th className="px-4 py-3.5 text-center font-semibold text-gray-700">{t('admin.customersPage.actions')}</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {paginatedCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle className="w-10 h-10 text-gray-300" />
                          <p className="text-gray-500 font-medium">{t('admin.customersPage.noResults')}</p>
                          <button
                            onClick={clearFilters}
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                          >
                            {t('admin.customersPage.clearFilters')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedCustomers.map((customer, index) => (
                      <motion.tr
                        key={customer.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, delay: index * 0.03 }}
                        className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={customer.avatar}
                              alt={customer.name}
                              className="w-9 h-9 rounded-full object-cover border border-gray-200"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(customer.name) + '&background=random'
                              }}
                            />
                            <div>
                              <p className="font-medium text-gray-900">{customer.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-gray-600">{customer.email}</td>
                        <td className="px-4 py-4 text-gray-600">{customer.phone}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <ShoppingBag className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">{customer.ordersCount}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-bold text-gray-900">{customer.totalSpent.toFixed(2)} ر.س</span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                              customer.status === 'Active'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            )}
                          >
                            {customer.status === 'Active' ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                            {statusLabel(customer.status)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-gray-600 whitespace-nowrap">{formatCustomerDate(customer.joinDate)}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setSelectedCustomer(customer)
                                setShowViewModal(true)
                              }}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title={t('admin.customersPage.view')}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">
                عرض <span className="font-medium text-gray-900">{(currentPage - 1) * itemsPerPage + 1}</span> إلى{' '}
                <span className="font-medium text-gray-900">
                  {Math.min(currentPage * itemsPerPage, filteredCustomers.length)}
                </span>{' '}
                من <span className="font-medium text-gray-900">{filteredCustomers.length}</span> عميل
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      'min-w-[36px] h-9 px-2 rounded-lg text-sm font-medium transition-colors',
                      page === currentPage
                        ? 'bg-orange-500 text-white'
                        : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* View Modal */}
      <AnimatePresence>
        {showViewModal && selectedCustomer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowViewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full text-right"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{t('admin.customersPage.view')} {selectedCustomer.name}</h3>
                  <p className="text-gray-500 text-sm">{t('admin.customersPage.customerDetails')}</p>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid gap-3">
                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-400">{t('admin.customersPage.customerName')}</p>
                  <p className="text-sm text-gray-900">{selectedCustomer.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-400">{t('admin.customersPage.customerEmail')}</p>
                  <p className="text-sm text-gray-900">{selectedCustomer.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-400">{t('admin.customersPage.customerPhone')}</p>
                  <p className="text-sm text-gray-900">{selectedCustomer.phone}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-400">{t('admin.customersPage.status')}</p>
                  <p className="text-sm text-gray-900">{statusLabel(selectedCustomer.status)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-400">{t('admin.customersPage.joinDate')}</p>
                  <p className="text-sm text-gray-900">{formatCustomerDate(selectedCustomer.joinDate)}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
