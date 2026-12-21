import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  X,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Truck,
  Wifi,
  WifiOff,
  Package,
  Star,
  Navigation,
  MapPin,
  Phone,
  AlertCircle,
  Bike,
  Car,
  CircleDot,
} from 'lucide-react'
import { cn } from '../../lib/utils'

type PartnerStatus = 'Online' | 'On Delivery' | 'Offline'
type VehicleType = 'Motorcycle' | 'Car' | 'Bicycle'

interface DeliveryPartner {
  id: number
  name: string
  phone: string
  avatar: string
  vehicleType: VehicleType
  rating: number
  trips: number
  status: PartnerStatus
  zone: string
  lat: number
  lng: number
}

const statusConfig: Record<PartnerStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  Online: { label: 'متصل', color: 'text-green-700', bg: 'bg-green-100', icon: Wifi },
  'On Delivery': { label: 'في التوصيل', color: 'text-orange-700', bg: 'bg-orange-100', icon: Package },
  Offline: { label: 'غير متصل', color: 'text-gray-700', bg: 'bg-gray-100', icon: X },
}

const vehicleIcons: Record<VehicleType, React.ElementType> = {
  Motorcycle: Bike,
  Car: Car,
  Bicycle: CircleDot,
}

const mockPartners: DeliveryPartner[] = [
  { id: 1, name: 'داويت تاديسي', phone: '+251 91 111 2222', avatar: 'https://i.pravatar.cc/150?u=31', vehicleType: 'Motorcycle', rating: 4.8, trips: 1240, status: 'Online', zone: 'أديس أبابا - بيول', lat: 9.03, lng: 38.74 },
  { id: 2, name: 'مهرت أبيبي', phone: '+251 92 333 4444', avatar: 'https://i.pravatar.cc/150?u=32', vehicleType: 'Car', rating: 4.9, trips: 890, status: 'On Delivery', zone: 'ديري داوا - كازانشيس', lat: 9.6, lng: 41.85 },
  { id: 3, name: 'زينب محمد', phone: '+251 93 555 6666', avatar: 'https://i.pravatar.cc/150?u=33', vehicleType: 'Motorcycle', rating: 4.6, trips: 650, status: 'Online', zone: 'ميكيلي - بلاك', lat: 13.5, lng: 39.47 },
  { id: 4, name: 'يوسف بيرهانو', phone: '+251 91 777 8888', avatar: 'https://i.pravatar.cc/150?u=34', vehicleType: 'Bicycle', rating: 4.7, trips: 420, status: 'Offline', zone: 'بحر دار - ساريز', lat: 11.59, lng: 37.39 },
  { id: 5, name: 'أملاك هايلي', phone: '+251 92 999 0000', avatar: 'https://i.pravatar.cc/150?u=35', vehicleType: 'Motorcycle', rating: 4.5, trips: 780, status: 'Online', zone: 'أديس أبابا - كيروس', lat: 9.02, lng: 38.76 },
  { id: 6, name: 'تاديسي غيرما', phone: '+251 93 222 3333', avatar: 'https://i.pravatar.cc/150?u=36', vehicleType: 'Car', rating: 4.9, trips: 1560, status: 'On Delivery', zone: 'ديري داوا - بامبيس', lat: 9.59, lng: 41.87 },
  { id: 7, name: 'بيتي أسفاو', phone: '+251 91 444 5555', avatar: 'https://i.pravatar.cc/150?u=37', vehicleType: 'Motorcycle', rating: 4.4, trips: 340, status: 'Offline', zone: 'ميكيلي - كوتبي', lat: 13.48, lng: 39.45 },
  { id: 8, name: 'سليمان ديميسي', phone: '+251 92 666 7777', avatar: 'https://i.pravatar.cc/150?u=38', vehicleType: 'Bicycle', rating: 4.8, trips: 520, status: 'Online', zone: 'بحر دار - مكسوريا', lat: 11.58, lng: 37.41 },
  { id: 9, name: 'فاتوما علي', phone: '+251 93 888 9999', avatar: 'https://i.pravatar.cc/150?u=39', vehicleType: 'Motorcycle', rating: 4.3, trips: 290, status: 'Offline', zone: 'أديس أبابا - أرات', lat: 9.01, lng: 38.72 },
  { id: 10, name: 'هوني ميكونين', phone: '+251 91 000 1111', avatar: 'https://i.pravatar.cc/150?u=40', vehicleType: 'Car', rating: 4.7, trips: 1100, status: 'On Delivery', zone: 'ديري داوا - شيرو ميدا', lat: 9.61, lng: 41.83 },
  { id: 11, name: 'غيتا تشاني', phone: '+251 92 222 3333', avatar: 'https://i.pravatar.cc/150?u=41', vehicleType: 'Motorcycle', rating: 4.6, trips: 670, status: 'Online', zone: 'ميكيلي - هداس', lat: 13.52, lng: 39.49 },
  { id: 12, name: 'ليلى أبدولا', phone: '+251 93 444 5555', avatar: 'https://i.pravatar.cc/150?u=42', vehicleType: 'Bicycle', rating: 4.5, trips: 380, status: 'Online', zone: 'بحر دار - كييه', lat: 11.6, lng: 37.38 },
]

const zoneOptions = [
  { value: 'All', label: 'كل المناطق' },
  { value: 'أديس أبابا', label: 'أديس أبابا' },
  { value: 'ديري داوا', label: 'ديري داوا' },
  { value: 'ميكيلي', label: 'ميكيلي' },
  { value: 'بحر دار', label: 'بحر دار' },
]

const statusOptions = [
  { value: 'All', label: 'الكل' },
  { value: 'Online', label: 'متصل' },
  { value: 'On Delivery', label: 'في التوصيل' },
  { value: 'Offline', label: 'غير متصل' },
]

export default function DeliveryPartnersPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [zoneFilter, setZoneFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(8)
  const [showDeleteModal, setShowDeleteModal] = useState<number | null>(null)
  const [list, setList] = useState<DeliveryPartner[]>(mockPartners)
  const [viewPartner, setViewPartner] = useState<DeliveryPartner | null>(null)
  const [editPartner, setEditPartner] = useState<DeliveryPartner | null>(null)

  const filteredPartners = useMemo(() => {
    let result = [...list]

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.phone.includes(q) ||
          p.zone.toLowerCase().includes(q)
      )
    }

    if (statusFilter !== 'All') {
      result = result.filter((p) => p.status === statusFilter)
    }

    if (zoneFilter !== 'All') {
      result = result.filter((p) => p.zone.includes(zoneFilter))
    }

    return result
  }, [search, statusFilter, zoneFilter, list])

  const totalPages = Math.ceil(filteredPartners.length / itemsPerPage)
  const paginatedPartners = filteredPartners.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const totalPartners = list.length
  const onlineCount = list.filter((p) => p.status === 'Online').length
  const onDeliveryCount = list.filter((p) => p.status === 'On Delivery').length
  const offlineCount = list.filter((p) => p.status === 'Offline').length

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setZoneFilter('All')
    setCurrentPage(1)
  }

  const hasFilters = search || statusFilter !== 'All' || zoneFilter !== 'All'

  const stats = [
    { title: 'إجمالي الشركاء', value: totalPartners.toString(), icon: Truck, color: 'bg-blue-50 text-blue-600' },
    { title: 'متصل', value: onlineCount.toString(), icon: Wifi, color: 'bg-green-50 text-green-600' },
    { title: 'في التوصيل', value: onDeliveryCount.toString(), icon: Package, color: 'bg-orange-50 text-orange-600' },
    { title: 'غير متصل', value: offlineCount.toString(), icon: WifiOff, color: 'bg-gray-50 text-gray-600' },
  ]

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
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
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">شركاء التوصيل</h1>
              <p className="text-gray-500 mt-1 text-sm">
                إجمالي الشركاء: <span className="font-semibold text-gray-900">{filteredPartners.length}</span>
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

        {/* Map Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-gray-900">مواقع الشركاء</h3>
          </div>
          <div className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
            {/* Map grid background */}
            <div className="absolute inset-0" style={{
              backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }} />
            {/* City labels */}
            <div className="absolute top-4 right-4 text-xs font-medium text-gray-400">أديس أبابا</div>
            <div className="absolute top-4 left-4 text-xs font-medium text-gray-400">ديري داوا</div>
            <div className="absolute bottom-4 right-4 text-xs font-medium text-gray-400">ميكيلي</div>
            <div className="absolute bottom-4 left-4 text-xs font-medium text-gray-400">بحر دار</div>
            {/* Partner pins */}
            {list.map((partner) => {
              const status = statusConfig[partner.status]
              const left = partner.status === 'Online' ? 20 + (partner.id * 7) % 60 : partner.status === 'On Delivery' ? 30 + (partner.id * 5) % 50 : 10 + (partner.id * 3) % 70
              const top = partner.status === 'Online' ? 15 + (partner.id * 4) % 50 : partner.status === 'On Delivery' ? 25 + (partner.id * 6) % 40 : 20 + (partner.id * 2) % 55
              return (
                <div
                  key={partner.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${left}%`, top: `${top}%` }}
                  title={`${partner.name} - ${status.label}`}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center',
                    status.bg
                  )}>
                    <Truck className={cn('w-4 h-4', status.color)} />
                  </div>
                  <div className={cn(
                    'absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white',
                    partner.status === 'Online' ? 'bg-green-500' : partner.status === 'On Delivery' ? 'bg-orange-500' : 'bg-gray-400'
                  )} />
                </div>
              )
            })}
            {/* Legend */}
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-gray-600">متصل</span>
              </div>
              <div className="flex items-center gap-2 text-xs mt-1">
                <span className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-gray-600">في التوصيل</span>
              </div>
              <div className="flex items-center gap-2 text-xs mt-1">
                <span className="w-2 h-2 rounded-full bg-gray-400" />
                <span className="text-gray-600">غير متصل</span>
              </div>
            </div>
          </div>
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
                placeholder="بحث بالاسم أو الهاتف..."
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

            <div className="relative min-w-[150px]">
              <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={zoneFilter}
                onChange={(e) => {
                  setZoneFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pr-10 pl-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer"
              >
                {zoneOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors whitespace-nowrap"
              >
                مسح الفلاتر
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
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الشريك</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الهاتف</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المركبة</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">التقييم</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الرحلات</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">الحالة</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-gray-700">المنطقة</th>
                  <th className="px-4 py-3.5 text-center font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {paginatedPartners.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle className="w-10 h-10 text-gray-300" />
                          <p className="text-gray-500 font-medium">لا يوجد شركاء مطابقين للفلاتر</p>
                          <button
                            onClick={clearFilters}
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                          >
                            مسح الفلاتر
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedPartners.map((partner, index) => {
                      const status = statusConfig[partner.status]
                      const StatusIcon = status.icon
                      const VehicleIcon = vehicleIcons[partner.vehicleType]
                      return (
                        <motion.tr
                          key={partner.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={partner.avatar}
                                alt={partner.name}
                                className="w-9 h-9 rounded-full object-cover border border-gray-200"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(partner.name) + '&background=random'
                                }}
                              />
                              <div>
                                <p className="font-medium text-gray-900">{partner.name}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span>{partner.phone}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <VehicleIcon className="w-4 h-4 text-gray-400" />
                              <span>
                                {partner.vehicleType === 'Motorcycle' ? 'دراجة نارية' : partner.vehicleType === 'Car' ? 'سيارة' : 'دراجة هوائية'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1.5">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="font-bold text-gray-900">{partner.rating}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <Navigation className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">{partner.trips}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                                status.bg,
                                status.color
                              )}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              {status.label}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-gray-600">{partner.zone}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-center gap-1">
                              <button onClick={() => setViewPartner(partner)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="عرض">
                                <MapPin className="w-4 h-4" />
                              </button>
                              <button onClick={() => setEditPartner(partner)} className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors" title="تعديل">
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setShowDeleteModal(partner.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="حذف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      )
                    })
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
                  {Math.min(currentPage * itemsPerPage, filteredPartners.length)}
                </span>{' '}
                من <span className="font-medium text-gray-900">{filteredPartners.length}</span> شريك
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

      {/* Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowDeleteModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full text-center"
            >
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">حذف الشريك</h3>
              <p className="text-gray-500 text-sm mb-6">
                هل أنت متأكد من حذف هذا الشريك؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="px-5 py-2.5 rounded-lg border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-medium text-sm hover:bg-red-700 transition-colors"
                >
                  حذف
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        {viewPartner && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setViewPartner(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()} className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
              <div className="flex items-center gap-4">
                <img src={viewPartner.avatar} className="w-16 h-16 rounded-full" />
                <div>
                  <h3 className="text-lg font-bold">{viewPartner.name}</h3>
                  <p className="text-sm text-gray-500">{viewPartner.phone}</p>
                  <p className="text-sm text-gray-500">المنطقة: {viewPartner.zone}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500">التقييم</p>
                  <p className="font-medium">{viewPartner.rating}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">الرحلات</p>
                  <p className="font-medium">{viewPartner.trips}</p>
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button onClick={() => setViewPartner(null)} className="px-4 py-2 border rounded">إغلاق</button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {editPartner && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditPartner(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()} className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
              <h3 className="text-lg font-bold mb-3">تعديل الشريك</h3>
              <PartnerForm initial={editPartner} onSubmit={(data) => { setList(prev => prev.map(p => p.id === data.id ? data : p)); setEditPartner(null); }} onCancel={() => setEditPartner(null)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function PartnerForm({ initial, onSubmit, onCancel }: { initial?: DeliveryPartner | null; onSubmit: (p: DeliveryPartner) => void; onCancel: () => void }) {
  const [form, setForm] = useState<DeliveryPartner>(initial ?? { id: 0, name: '', phone: '', avatar: '', vehicleType: 'Motorcycle', rating: 0, trips: 0, status: 'Offline', zone: '', lat: 0, lng: 0 })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
      <div>
        <label className="text-sm text-gray-600">الاسم</label>
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div>
        <label className="text-sm text-gray-600">الهاتف</label>
        <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select value={form.vehicleType} onChange={e => setForm({ ...form, vehicleType: e.target.value as DeliveryPartner['vehicleType'] })} className="mt-1 p-2 border rounded">
          <option value="Motorcycle">دراجة نارية</option>
          <option value="Car">سيارة</option>
          <option value="Bicycle">دراجة هوائية</option>
        </select>
        <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as DeliveryPartner['status'] })} className="mt-1 p-2 border rounded">
          <option value="Online">متصل</option>
          <option value="On Delivery">في التوصيل</option>
          <option value="Offline">غير متصل</option>
        </select>
      </div>
      <div>
        <label className="text-sm text-gray-600">المنطقة</label>
        <input value={form.zone} onChange={e => setForm({ ...form, zone: e.target.value })} className="w-full mt-1 p-2 border rounded" />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">إلغاء</button>
        <button type="submit" className="px-4 py-2 bg-orange-500 text-white rounded">حفظ</button>
      </div>
    </form>
  )
}
