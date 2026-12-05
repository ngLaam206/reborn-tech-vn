import { describe, it, expect } from 'vitest'

const FREE_SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

function calculateShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}

function calculateTotal(subtotal: number): { shipping: number; total: number } {
  const shipping = calculateShipping(subtotal)
  return { shipping, total: subtotal + shipping }
}

describe('shipping rules', () => {
  it('charges 30000 when subtotal is below threshold', () => {
    expect(calculateShipping(100_000)).toBe(30_000)
  })

  it('is free exactly at the threshold', () => {
    expect(calculateShipping(500_000)).toBe(0)
  })

  it('is free above the threshold', () => {
    expect(calculateShipping(600_000)).toBe(0)
  })

  it('charges shipping on a 190000 subtotal', () => {
    const { shipping, total } = calculateTotal(190_000)
    expect(shipping).toBe(30_000)
    expect(total).toBe(220_000)
  })

  it('no shipping on 1000000 subtotal', () => {
    const { shipping, total } = calculateTotal(1_000_000)
    expect(shipping).toBe(0)
    expect(total).toBe(1_000_000)
  })

  it('499999 is below threshold', () => {
    expect(calculateShipping(499_999)).toBe(30_000)
  })
})
