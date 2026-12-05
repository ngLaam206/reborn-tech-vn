import { useEffect, useState } from 'react'
import { api, Order } from '../api/client'
import { Money } from '../components/Money'

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  New: { bg: '#06D6A0', text: '#073B4C' },
  Shipping: { bg: '#118AB2', text: 'white' },
  Completed: { bg: '#FFC145', text: '#073B4C' },
  Cancelled: { bg: '#EF476F', text: 'white' },
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<number | null>(null)

  function load() {
    api.getOrders().then(setOrders).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleStatusChange(orderId: number, status: string) {
    try {
      const updated = await api.updateOrderStatus(orderId, status)
      setOrders((prev) => prev.map((o) => o.id === orderId ? updated : o))
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>Orders</h1>

      {loading ? <p>Loading...</p> : orders.length === 0 ? (
        <p style={{ color: '#5a7a85' }}>No orders yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {orders.map((order) => {
            const sc = STATUS_COLORS[order.status] ?? { bg: '#CDD8DB', text: '#073B4C' }
            const isExpanded = expanded === order.id
            return (
              <div key={order.id} style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(7,59,76,0.06)', overflow: 'hidden' }}>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', cursor: 'pointer' }}
                  onClick={() => setExpanded(isExpanded ? null : order.id)}
                >
                  <div style={{ flex: 1 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem' }}>{order.code}</span>
                    <span style={{ color: '#5a7a85', fontSize: '0.85rem', marginLeft: '12px' }}>
                      {new Date(order.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 500 }}>{order.customer_name}</p>
                    <p style={{ fontSize: '0.82rem', color: '#5a7a85' }}>{order.customer_phone}</p>
                  </div>
                  <Money amount={order.total} />
                  <select
                    value={order.status}
                    onChange={(e) => { e.stopPropagation(); handleStatusChange(order.id, e.target.value) }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      background: sc.bg, color: sc.text, border: 'none',
                      borderRadius: '999px', padding: '5px 12px', fontWeight: 600,
                      fontSize: '0.82rem', cursor: 'pointer', outline: 'none',
                    }}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span style={{ color: '#5a7a85', fontSize: '0.9rem' }}>{isExpanded ? '▲' : '▼'}</span>
                </div>

                {isExpanded && (
                  <div style={{ borderTop: '1px solid #F0F4F5', padding: '16px 20px', background: '#FAFCFC' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', marginBottom: '14px', fontSize: '0.88rem' }}>
                      <div><span style={{ color: '#5a7a85' }}>Email: </span>{order.customer_email}</div>
                      <div><span style={{ color: '#5a7a85' }}>Phone: </span>{order.customer_phone}</div>
                      <div style={{ gridColumn: '1/-1' }}><span style={{ color: '#5a7a85' }}>Address: </span>{order.customer_address}</div>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                      <thead>
                        <tr style={{ color: '#5a7a85' }}>
                          <th style={{ textAlign: 'left', paddingBottom: '6px' }}>Product</th>
                          <th style={{ textAlign: 'right', paddingBottom: '6px' }}>Qty</th>
                          <th style={{ textAlign: 'right', paddingBottom: '6px' }}>Unit price</th>
                          <th style={{ textAlign: 'right', paddingBottom: '6px' }}>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.lines.map((l) => (
                          <tr key={l.id}>
                            <td style={{ padding: '4px 0' }}>{l.product_name}</td>
                            <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{l.quantity}</td>
                            <td style={{ textAlign: 'right' }}><Money amount={l.unit_price} /></td>
                            <td style={{ textAlign: 'right' }}><Money amount={l.unit_price * l.quantity} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px', marginTop: '10px', fontSize: '0.88rem' }}>
                      <span>Shipping: <Money amount={order.shipping_fee} /></span>
                      <span style={{ fontWeight: 700 }}>Total: <Money amount={order.total} /></span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
