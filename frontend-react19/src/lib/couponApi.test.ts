import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'
import { createAdminCoupon, quoteCoupon, upsertExchangeRate } from './couponApi'

vi.mock('./api', () => ({
  api: {
    post: vi.fn(),
    put: vi.fn(),
  },
}))

describe('couponApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends only the code and item references to the authoritative quote endpoint', async () => {
    const quote = { eligible: true, discount: 100, total: 460 }
    vi.mocked(api.post).mockResolvedValue({ data: { data: quote } })
    const items = [{ productId: 'p1', quantity: 2 }]

    await expect(quoteCoupon('preview50', items)).resolves.toEqual(quote)
    expect(api.post).toHaveBeenCalledWith('/coupons/quote', { code: 'preview50', items })
  })

  it('keeps admin coupon and exchange-rate writes on protected admin endpoints', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { data: { id: 'c1' } } })
    vi.mocked(api.put).mockResolvedValue({ data: { data: { id: 'r1' } } })

    await createAdminCoupon({ code: 'PREVIEW50' })
    await upsertExchangeRate({ baseCurrency: 'YER', quoteCurrency: 'USD', rate: 2 })

    expect(api.post).toHaveBeenCalledWith('/admin/coupons', { code: 'PREVIEW50' })
    expect(api.put).toHaveBeenCalledWith('/admin/coupons/exchange-rates', { baseCurrency: 'YER', quoteCurrency: 'USD', rate: 2 })
  })
})
