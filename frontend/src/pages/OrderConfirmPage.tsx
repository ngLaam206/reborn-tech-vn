import { useParams, useLocation, Link } from 'react-router-dom'
import { formatVND } from '../utils/format'

export default function OrderConfirmPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const state = location.state as { total: number; subtotal: number; shipping: number } | null

  return (
    <main style={{ maxWidth: 500, margin: '0 auto', padding: '4rem 1rem', textAlign: 'center' }}>
      <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>✅</div>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>Đặt hàng thành công!</h1>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>Chúng tôi sẽ liên hệ xác nhận đơn hàng sớm nhất.</p>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', padding: '1.5rem', marginBottom: '2rem', textAlign: 'left' }}>
        <div style={{ marginBottom: 12 }}>
          <span style={{ fontSize: '0.78rem', color: '#6b7280', display: 'block', marginBottom: 4 }}>MÃ ĐƠN HÀNG</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '1.1rem', color: '#073B4C' }}>{id}</span>
        </div>
        {state && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 8 }}>
              <span>Tạm tính</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(state.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 12 }}>
              <span>Phí giao hàng</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', color: state.shipping === 0 ? '#06D6A0' : undefined }}>
                {state.shipping === 0 ? 'Miễn phí' : formatVND(state.shipping)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #F0F4F5', fontWeight: 800 }}>
              <span>Tổng cộng</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(state.total)}</span>
            </div>
          </>
        )}
      </div>

      <Link to="/" style={{ display: 'inline-block', padding: '12px 28px', background: '#06D6A0', color: '#073B4C', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem' }}>
        Tiếp tục mua sắm
      </Link>
    </main>
  )
}
