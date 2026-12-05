const BASE = '/api'

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  image: string | null
  description: string | null
}

export interface OrderLine {
  id: number
  order_id: number
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: number
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping_fee: number
  total: number
  status: string
  created_at: string
  lines: OrderLine[]
}

export interface OrderCreatePayload {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: string; quantity: number }[]
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || res.statusText)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  getProducts: () => request<Product[]>('/products'),
  getProduct: (id: string) => request<Product>(`/products/${id}`),
  createProduct: (data: Omit<Product, 'id'> & { id?: string }) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: Partial<Product>) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: string) =>
    request<void>(`/products/${id}`, { method: 'DELETE' }),

  getOrders: () => request<Order[]>('/orders'),
  createOrder: (data: OrderCreatePayload) =>
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateOrderStatus: (id: number, status: string) =>
    request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
}
