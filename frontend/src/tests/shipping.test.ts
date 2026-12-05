import { describe, it, expect } from 'vitest'

function calcShipping(subtotal: number): number {
  return subtotal >= 500_000 ? 0 : 30_000
}

describe('shipping', () => {
  it('free at threshold', () => expect(calcShipping(500_000)).toBe(0))
  it('free above threshold', () => expect(calcShipping(1_000_000)).toBe(0))
  it('fee below threshold', () => expect(calcShipping(499_999)).toBe(30_000))
  it('fee on zero', () => expect(calcShipping(0)).toBe(30_000))
})
