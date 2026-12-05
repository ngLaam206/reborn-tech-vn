import { useNavigate } from 'react-router-dom'
import { useCart } from '../store/cartStore'
import { formatVND } from '../utils/format'

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal, shipping, total } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <main style={{ maxWidth: 700, margin: '0 auto', padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>🛒</div>
        <h2 style={{ marginBottom: 8 }}>Giỏ hàng trống</h2>
        <button onClick={() => navigate('/')} style={{ marginTop: 16, padding: '10px 24px', background: '#06D6A0', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', color: '#073B4C' }}>
          Tiếp tục mua
        </button>
      </main>
    )
  }

  return (
    <main style={{ maxWidth: 700, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>Giỏ hàng</h1>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', overflow: 'hidden', marginBottom: '1.5rem' }}>
        {items.map((item, i) => (
          <div key={item.product.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', borderBottom: i < items.length - 1 ? '1px solid #F0F4F5' : 'none' }}>
            <div style={{ width: 60, height: 60, borderRadius: 8, overflow: 'hidden', background: '#F0F4F5', flexShrink: 0 }}>
              {item.product.image
                ? <img src={`/${item.product.image}`} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>{item.product.name}</p>
              <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{formatVND(item.product.price)} / cái</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => updateQty(item.product.id, item.quantity - 1)} style={{ width: 28, height: 28, border: '1.5px solid #CDD8DB', borderRadius: 6, background: '#fff', cursor: 'pointer' }}>−</button>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
              <button onClick={() => updateQty(item.product.id, Math.min(item.product.stock, item.quantity + 1))} style={{ width: 28, height: 28, border: '1.5px solid #CDD8DB', borderRadius: 6, background: '#fff', cursor: 'pointer' }}>+</button>
            </div>
            <p style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, minWidth: 110, textAlign: 'right', fontSize: '0.9rem' }}>{formatVND(item.product.price * item.quantity)}</p>
            <button onClick={() => removeItem(item.product.id)} style={{ background: 'none', border: 'none', color: '#EF476F', cursor: 'pointer', fontSize: '1.1rem', padding: '4px' }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', padding: '1.25rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
          <span>Tạm tính</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{formatVND(subtotal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.9rem' }}>
          <span>Phí giao hàng</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: shipping === 0 ? '#06D6A0' : undefined }}>
            {shipping === 0 ? 'Miễn phí' : formatVND(shipping)}
          </span>
        </div>
        {shipping > 0 && (
          <p style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: 12 }}>
            Mua thêm {formatVND(500_000 - subtotal)} để được miễn phí giao hàng
          </p>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #F0F4F5', fontWeight: 800, fontSize: '1.1rem' }}>
          <span>Tổng cộng</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(total)}</span>
        </div>
      </div>

      <button onClick={() => navigate('/checkout')} style={{ width: '100%', padding: '14px', background: '#073B4C', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '1rem', cursor: 'pointer', fontFamily: 'inherit' }}>
        Tiến hành đặt hàng →
      </button>
    </main>
  )
}
