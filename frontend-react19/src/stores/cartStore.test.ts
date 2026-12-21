import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from './cartStore'

const item = {
  id: 'p1',
  productId: 'p1',
  name: 'Test',
  image: '',
  price: 100,
}

describe('cartStore coupon state', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], couponCode: '' })
  })

  it('normalizes and clears the selected coupon without applying a client-side discount', () => {
    useCartStore.getState().setCouponCode(' preview50 ')
    expect(useCartStore.getState().couponCode).toBe('PREVIEW50')
    expect(useCartStore.getState().getSubtotal()).toBe(0)

    useCartStore.getState().addItem(item)
    useCartStore.getState().addItem(item)
    expect(useCartStore.getState().getSubtotal()).toBe(200)
    expect(useCartStore.getState().getTotal()).toBe(200)

    useCartStore.getState().clearCoupon()
    expect(useCartStore.getState().couponCode).toBe('')
    expect(useCartStore.getState().getTotal()).toBe(200)
  })
})
