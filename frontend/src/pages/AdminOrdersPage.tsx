import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Order } from '../types'
import { formatVND } from '../utils/format'

const STATUS_COLORS: Record<string, string> = {
  New: '#FFC145',
  Shipping: '#118AB2',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => { api.orders.list().then(setOrders) }, [])

  return (
    <main style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Admin — Đơn hàng</h1>
        <a href="/admin/products" style={{ padding: '8px 16px', background: '#F0F4F5', borderRadius: 8, fontWeight: 600, fontSize: '0.85rem', color: '#073B4C' }}>Sản phẩm</a>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', overflow: 'hidden' }}>
        {orders.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>Chưa có đơn hàng nào.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: '#F0F4F5' }}>
                {['Mã đơn', 'Khách hàng', 'Sản phẩm', 'Tổng tiền', 'Trạng thái', 'Ngày đặt'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, fontSize: '0.78rem', color: '#6b7280' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((o, i) => (
                <tr key={o.id} style={{ borderTop: i > 0 ? '1px solid #F0F4F5' : 'none' }}>
                  <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '0.82rem' }}>{o.id}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <p style={{ fontWeight: 600, marginBottom: 2 }}>{o.customer_name}</p>
                    <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>{o.customer_phone}</p>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.82rem', color: '#6b7280' }}>
                    {o.lines.map(l => `${l.product_name} ×${l.quantity}`).join(', ')}
                  </td>
                  <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{formatVND(o.total)}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{ background: STATUS_COLORS[o.status] + '22', color: STATUS_COLORS[o.status], fontWeight: 700, fontSize: '0.75rem', padding: '3px 10px', borderRadius: 999 }}>
                      {o.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.82rem', color: '#6b7280' }}>{o.created_at.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  )
}
