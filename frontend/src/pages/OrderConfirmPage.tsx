import { useLocation, Link } from 'react-router-dom'
import { Money } from '../components/Money'
import { Order } from '../api/client'

export default function OrderConfirmPage() {
  const location = useLocation()
  const order: Order | undefined = location.state?.order

  if (!order) {
    return (
      <div style={{ maxWidth: '500px', margin: '64px auto', padding: '0 24px', textAlign: 'center' }}>
        <p style={{ marginBottom: '16px' }}>No order found.</p>
        <Link to="/" style={{ color: '#06D6A0', fontWeight: 600 }}>Back to shop</Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '560px', margin: '48px auto', padding: '0 24px', textAlign: 'center' }}>
      <div
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '40px 32px',
          boxShadow: '0 4px 20px rgba(7,59,76,0.1)',
        }}
      >
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✓</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>Order placed</h1>
        <p style={{ color: '#5a7a85', marginBottom: '24px' }}>
          We'll contact you to arrange delivery.
        </p>

        <div
          style={{
            background: '#F0F4F5',
            borderRadius: '10px',
            padding: '16px 20px',
            marginBottom: '24px',
            textAlign: 'left',
          }}
        >
          <div style={rowStyle}>
            <span style={{ color: '#5a7a85', fontSize: '0.88rem' }}>Order code</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.05rem' }}>
              {order.code}
            </span>
          </div>
          <div style={rowStyle}>
            <span style={{ color: '#5a7a85', fontSize: '0.88rem' }}>Customer</span>
            <span>{order.customer_name}</span>
          </div>
          <div style={rowStyle}>
            <span style={{ color: '#5a7a85', fontSize: '0.88rem' }}>Total</span>
            <Money amount={order.total} />
          </div>
          {order.shipping_fee === 0 && (
            <p style={{ fontSize: '0.8rem', color: '#06D6A0', marginTop: '4px' }}>Free shipping</p>
          )}
        </div>

        <Link
          to="/"
          style={{
            display: 'inline-block',
            background: '#073B4C',
            color: 'white',
            padding: '10px 28px',
            borderRadius: '8px',
            fontWeight: 600,
          }}
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}

const rowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '10px',
}
