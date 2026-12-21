import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Home, Briefcase, Star, Trash2, Check, X
} from 'lucide-react'
import type { Address } from '../../types'

const mockAddresses: Address[] = [
  {
    id: '1',
    label: 'Home',
    streetAddress: '123 Main Street, Apt 4B',
    city: 'New York',
    subCity: 'Manhattan',
    buildingName: 'The Plaza',
    apartmentNumber: '4B',
    postalCode: '10001',
    country: 'USA',
    isDefault: true,
    createdAt: '2024-01-01',
  },
  {
    id: '2',
    label: 'Work',
    streetAddress: '456 Business Ave, Floor 12',
    city: 'New York',
    subCity: 'Brooklyn',
    buildingName: 'Business Tower',
    apartmentNumber: '1201',
    postalCode: '10002',
    country: 'USA',
    isDefault: false,
    createdAt: '2024-02-01',
  },
]

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(mockAddresses)
  const [isAdding, setIsAdding] = useState(false)
  const [newAddress, setNewAddress] = useState({
    label: '',
    streetAddress: '',
    city: '',
    subCity: '',
    buildingName: '',
    apartmentNumber: '',
    floorNumber: '',
    landmark: '',
    postalCode: '',
  })

  const handleAdd = () => {
    const address: Address = {
      id: Date.now().toString(),
      label: newAddress.label || 'Home',
      streetAddress: newAddress.streetAddress,
      city: newAddress.city,
      subCity: newAddress.subCity || undefined,
      buildingName: newAddress.buildingName || undefined,
      apartmentNumber: newAddress.apartmentNumber || undefined,
      floorNumber: newAddress.floorNumber || undefined,
      landmark: newAddress.landmark || undefined,
      postalCode: newAddress.postalCode || undefined,
      country: 'USA',
      isDefault: addresses.length === 0,
      createdAt: new Date().toISOString(),
    }
    setAddresses([...addresses, address])
    setIsAdding(false)
    setNewAddress({ label: '', streetAddress: '', city: '', subCity: '', buildingName: '', apartmentNumber: '', floorNumber: '', landmark: '', postalCode: '' })
  }

  const handleDelete = (id: string) => {
    setAddresses(addresses.filter((a) => a.id !== id))
  }

  const handleSetDefault = (id: string) => {
    setAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })))
  }

  const getIcon = (label = '') => {
    if (label.toLowerCase().includes('home')) return Home
    if (label.toLowerCase().includes('work')) return Briefcase
    return Star
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Addresses</h1>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-full text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New
          </button>
        </div>

        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-card rounded-xl border border-border p-4 space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Label (e.g. Home)"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <input
                placeholder="Street Address"
                value={newAddress.streetAddress}
                onChange={(e) => setNewAddress({ ...newAddress, streetAddress: e.target.value })}
                className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Sub City / Area"
                  value={newAddress.subCity}
                  onChange={(e) => setNewAddress({ ...newAddress, subCity: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  placeholder="Building Name"
                  value={newAddress.buildingName}
                  onChange={(e) => setNewAddress({ ...newAddress, buildingName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  placeholder="Apt #"
                  value={newAddress.apartmentNumber}
                  onChange={(e) => setNewAddress({ ...newAddress, apartmentNumber: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  placeholder="Floor"
                  value={newAddress.floorNumber}
                  onChange={(e) => setNewAddress({ ...newAddress, floorNumber: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  placeholder="Postal Code"
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <input
                placeholder="Landmark (optional)"
                value={newAddress.landmark}
                onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  className="flex-1 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
                >
                  Save Address
                </button>
                <button
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2.5 bg-muted text-foreground rounded-lg text-sm hover:bg-muted/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-3">
          {addresses.map((address, index) => {
            const Icon = getIcon(address.label)
            return (
              <motion.div
                key={address.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-card rounded-xl border p-4 ${
                  address.isDefault ? 'border-primary/50 shadow-glow' : 'border-border'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    address.isDefault ? 'bg-primary/10' : 'bg-muted'
                  }`}>
                    <Icon className={`w-5 h-5 ${address.isDefault ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{address.label}</span>
                      {address.isDefault && (
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {address.streetAddress}
                      {address.buildingName && `, ${address.buildingName}`}
                      {address.apartmentNumber && `, Apt ${address.apartmentNumber}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {address.city}
                      {address.subCity && `, ${address.subCity}`}
                      {address.postalCode && ` ${address.postalCode}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {!address.isDefault && (
                      <button
                        onClick={() => handleSetDefault(address.id)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                        title="Set as default"
                      >
                        <Check className="w-4 h-4 text-muted-foreground" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
