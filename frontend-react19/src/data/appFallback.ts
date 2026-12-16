import { products100 } from './products100'
import type { Category, Order, OrderStatus } from '../types'

const categoryNameMap: Record<string, { name: string; slug: string }> = {
  'الفواكه': { name: 'Fruits', slug: 'fruits' },
  'الخضروات': { name: 'Vegetables', slug: 'vegetables' },
  'الألبان': { name: 'Dairy & Breakfast', slug: 'dairy-breakfast' },
  'المخبوزات': { name: 'Bakery & Biscuits', slug: 'bakery-biscuits' },
  'اللحوم والدواجن': { name: 'Meat & Poultry', slug: 'meat-poultry' },
  'المأكولات البحرية': { name: 'Seafood', slug: 'seafood' },
  'المشروبات': { name: 'Cold Drinks & Juices', slug: 'cold-drinks-juices' },
  'الوجبات الخفيفة': { name: 'Snacks', slug: 'snacks' },
  'العناية الشخصية': { name: 'Personal Care', slug: 'personal-care' },
  'المنظفات': { name: 'Cleaning', slug: 'cleaning' },
  'الأطعمة المجمدة': { name: 'Frozen Food', slug: 'frozen-food' },
  'البهارات': { name: 'Spices', slug: 'spices' },
  'الحلويات': { name: 'Sweets', slug: 'sweets' },
}

const categoryIcons: Record<string, string> = {
  'الفواكه': '🍎',
  'الخضروات': '🥗',
  'الألبان': '🥛',
  'المخبوزات': '🥐',
  'اللحوم والدواجن': '🥩',
  'المأكولات البحرية': '🐟',
  'المشروبات': '🥤',
  'الوجبات الخفيفة': '🍪',
  'العناية الشخصية': '🛁',
  'المنظفات': '🧼',
  'الأطعمة المجمدة': '❄️',
  'البهارات': '🌶️',
  'الحلويات': '🍬',
}

export function getLocalCategories(): Category[] {
  const counts = products100.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1
    return acc
  }, {})

  return Object.entries(counts).map(([nameAr, count], index) => {
    const mapped = categoryNameMap[nameAr] || { name: nameAr, slug: `category-${index}` }
    return {
      id: `local-cat-${index}`,
      name: mapped.name,
      nameAr,
      slug: mapped.slug,
      icon: categoryIcons[nameAr] || '📦',
      sortOrder: index,
      isActive: true,
      isFeatured: index < 6,
      productCount: count,
    }
  })
}

const sampleCustomers = [
  { firstName: 'أحمد', lastName: 'محمد', email: 'ahmed@example.com', phone: '+251911000001' },
  { firstName: 'سارة', lastName: 'علي', email: 'sara@example.com', phone: '+251911000002' },
  { firstName: 'دawit', lastName: 'Tadesse', email: 'dawit@example.com', phone: '+251911000003' },
  { firstName: 'مeryem', lastName: 'Hassan', email: 'meryem@example.com', phone: '+251911000004' },
  { firstName: 'يوسف', lastName: 'إبراهيم', email: 'yousef@example.com', phone: '+251911000005' },
  { firstName: 'ليلى', lastName: 'عمر', email: 'laila@example.com', phone: '+251911000006' },
]

const sampleStatuses: OrderStatus[] = ['delivered', 'shipped', 'confirmed', 'pending', 'cancelled', 'delivered', 'shipped', 'confirmed']

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

export function getLocalOrders(count = 8): Order[] {
  const orders: Order[] = []

  for (let i = 0; i < count; i++) {
    const customer = sampleCustomers[i % sampleCustomers.length]
    const itemsCount = 1 + Math.floor(seededRandom(i + 1) * 3)
    const items: Order['items'] = []
    let subtotal = 0

    for (let j = 0; j < itemsCount; j++) {
      const productIndex = Math.floor(seededRandom(i * 10 + j + 2) * products100.length)
      const product = products100[productIndex]
      const quantity = 1 + Math.floor(seededRandom(i * 20 + j + 3) * 3)
      const total = Math.round(product.price * quantity * 100) / 100
      subtotal += total
      items.push({
        id: `local-item-${i}-${j}`,
        productId: String(product.id),
        name: product.nameAr,
        image: product.image,
        price: product.price,
        quantity,
        total,
      })
    }

    const deliveryFee = 25
    const discount = 0
    const total = Math.round((subtotal + deliveryFee - discount) * 100) / 100
    const status = sampleStatuses[i % sampleStatuses.length]
    const daysAgo = Math.floor(seededRandom(i + 5) * 7)
    const hoursAgo = Math.floor(seededRandom(i + 6) * 24)
    const createdAt = new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000).toISOString()

    orders.push({
      id: `local-order-${i}`,
      orderNumber: `ORD-${1000 + i}`,
      status,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      deliveryFee,
      discount,
      total,
      address: {
        id: `local-addr-${i}`,
        label: 'المنزل',
        streetAddress: 'شارع الأمير محمد',
        city: 'أديس أبابا',
        country: 'إثيوبيا',
        isDefault: true,
        createdAt,
      },
      paymentMethod: i % 2 === 0 ? 'cash' : 'card',
      user: customer,
      createdAt,
      updatedAt: createdAt,
    })
  }

  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function getLocalDashboardStats() {
  const orders = getLocalOrders(12)
  const categories = getLocalCategories()
  const totalOrders = orders.length
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0)
  const totalProducts = products100.length
  const totalCategories = categories.length
  const totalCustomers = sampleCustomers.length * 3

  const statusCounts = orders.reduce(
    (acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1
      return acc
    },
    {} as Record<OrderStatus, number>
  )

  const salesData: { day: string; value: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const day = d.toLocaleDateString('ar-SA', { weekday: 'long' })
    const value = orders
      .filter((o) => new Date(o.createdAt).toLocaleDateString('ar-SA', { weekday: 'long' }) === day)
      .reduce((sum, o) => sum + o.total, 0)
    salesData.push({ day, value })
  }

  return {
    totalOrders,
    totalRevenue,
    totalProducts,
    totalCategories,
    totalCustomers,
    pendingOrders: statusCounts.pending || 0,
    preparingOrders: (statusCounts.confirmed || 0) + (statusCounts.processing || 0),
    outForDelivery: statusCounts.shipped || 0,
    deliveredOrders: statusCounts.delivered || 0,
    cancelledOrders: statusCounts.cancelled || 0,
    recentOrders: orders.slice(0, 5),
    salesData,
  }
}
