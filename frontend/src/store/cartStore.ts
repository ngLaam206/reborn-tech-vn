import { createContext, useContext, useState, useCallback } from 'react'
import type { Product, CartItem } from '../types'

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  updateQty: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clear: () => void
  totalCount: number
  subtotal: number
  shipping: number
  total: number
}

import React from 'react'

export const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id)
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock)
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: newQty } : i)
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }]
    })
  }, [])

  const updateQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(i => i.product.id !== productId))
    } else {
      setItems(prev => prev.map(i => i.product.id === productId ? { ...i, quantity } : i))
    }
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.product.id !== productId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const totalCount = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = subtotal >= 500_000 ? 0 : (subtotal > 0 ? 30_000 : 0)
  const total = subtotal + shipping

  return React.createElement(CartContext.Provider, {
    value: { items, addItem, updateQty, removeItem, clear, totalCount, subtotal, shipping, total }
  }, children)
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
