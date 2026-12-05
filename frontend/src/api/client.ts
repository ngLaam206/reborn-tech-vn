import type { Product, Order } from '../types'

const BASE = '/api'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

async function put<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export const api = {
  products: {
    list: () => get<Product[]>('/products'),
    get: (id: string) => get<Product>(`/products/${id}`),
    create: (data: Omit<Product, 'id'>) => post<Product>('/products', data),
    update: (id: string, data: Omit<Product, 'id'>) => put<Product>(`/products/${id}`, data),
  },
  orders: {
    list: () => get<Order[]>('/orders'),
    get: (id: string) => get<Order>(`/orders/${id}`),
    create: (data: { customer_name: string; customer_phone: string; customer_email: string; customer_address: string; lines: { product_id: string; quantity: number }[] }) =>
      post<{ id: string; total: number; shipping: number; subtotal: number }>('/orders', data),
  },
}
