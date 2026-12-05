export interface Product {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  image: string | null
  description: string | null
}

export interface OrderLine {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
  lines: OrderLine[]
}

export interface CartItem {
  product: Product
  quantity: number
}
