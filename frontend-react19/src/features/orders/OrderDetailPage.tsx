import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle, Clock, MapPin, AlertCircle } from 'lucide-react'
import { useOrder } from '../../hooks/useOrders'
import { formatPrice, formatDate } from '../../lib/utils'
import type { OrderStatus } from '../../types'
import LoadingScreen from '../../components/LoadingScreen'

const trackingSteps: { status: OrderStatus; label: string; description: string }[] = [
  { status: 'pending', label: 'Order Placed', description: 'Your order has been received' },
  { status: 'confirmed', label: 'Confirmed', description: 'Order confirmed by store' },
  { status: 'processing', label: 'Processing', description: 'Items are being prepared' },
  { status: 'shipped', label: 'Out for Delivery', description: 'Driver is on the way' },
  { status: 'delivered', label: 'Delivered', description: 'Order delivered successfully' },
]

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: order, isLoading } = useOrder(id || '')

  if (isLoading) return <LoadingScreen />
  if (!order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-3 bg-primary text-white rounded-full font-medium mt-4"
          >
            Back to Orders
          </button>
        </div>
      </div>
    )
  }

  const currentStepIndex = trackingSteps.findIndex((s) => s.status === order.status)

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/orders')}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold">Order #{order.orderNumber}</h1>
            <p className="text-sm text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">Order Status</h2>
          <div className="space-y-4">
            {trackingSteps.map((step, index) => {
              const isCompleted = index <= currentStepIndex
              const isCurrent = index === currentStepIndex
              return (
                <div key={step.status} className="flex items-start gap-4">
                  <div className="relative">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isCompleted ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    {index < trackingSteps.length - 1 && (
                      <div className={`absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-8 ${
                        isCompleted ? 'bg-primary' : 'bg-muted'
                      }`} />
                    )}
                  </div>
                  <div className="pb-6">
                    <p className={`font-medium ${isCurrent ? 'text-primary' : ''}`}>{step.label}</p>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                    {isCurrent && order.estimatedDelivery && (
                      <p className="text-sm text-success mt-1">
                        Estimated: {formatDate(order.estimatedDelivery)}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Items */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">Order Items</h2>
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">🥬</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <span className="font-medium">{formatPrice(item.total)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Fee</span>
              <span>{order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="border-t border-border pt-2 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">Delivery Address</h2>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium">{order.address?.label || order.address?.buildingName || 'Delivery Address'}</p>
              <p className="text-sm text-muted-foreground">
                {order.address?.streetAddress}
                {order.address?.buildingName && `, ${order.address.buildingName}`}
                {order.address?.apartmentNumber && `, Apt ${order.address.apartmentNumber}`}
              </p>
              <p className="text-sm text-muted-foreground">
                {order.address?.city}
                {order.address?.subCity && `, ${order.address.subCity}`}
                {order.address?.postalCode && ` ${order.address.postalCode}`}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
