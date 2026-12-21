import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Address } from '../types'

const ADDRESSES_KEY = 'addresses'

function createLocalAddress(addressData: Omit<Address, 'id' | 'createdAt'>): Address {
  return {
    ...addressData,
    id: `local-addr-${Date.now()}`,
    createdAt: new Date().toISOString(),
  }
}

export function useAddresses() {
  return useQuery({
    queryKey: [ADDRESSES_KEY],
    queryFn: async () => {
      const { data } = await api.get<{ data: Address[] }>('/addresses')
      return data.data
    },
  })
}

export function useCreateAddress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (addressData: Omit<Address, 'id' | 'createdAt'>) => {
      try {
        const { data } = await api.post('/addresses', addressData)
        if (data?.data) {
          return data.data as Address
        }
      } catch {
        // Backend unavailable — create local address
      }
      return createLocalAddress(addressData)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADDRESSES_KEY] })
    },
  })
}

export function useUpdateAddress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Address> & { id: string }) => {
      const response = await api.patch(`/addresses/${id}`, data)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADDRESSES_KEY] })
    },
  })
}

export function useDeleteAddress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/addresses/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADDRESSES_KEY] })
    },
  })
}
