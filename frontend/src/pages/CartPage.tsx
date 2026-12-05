import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { Money } from '../components/Money'

const FREE_SHIPPING = 500_000
const SHIPPING_FEE = 30_000

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore()
  const navigate = useNavigate()

  const sub = subtotal()
  const shipping = sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE
  const total = sub + shipping

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: '700px', margin: '64px auto', padding: '0 24px', textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', color: '#5a7a85', marginBottom: '24px' }}>Your cart is empty.</p>
        <Link
          to="/"
          style={{
            background: '#073B4C',
            color: 'white',
            padding: '10px 24px',
            borderRadius: '8px',
            fontWeight: 600,
          }}
        >
          Browse products
        </Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>Cart</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
        {items.map((item) => (
          <div
            key={item.productId}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
              boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
            }}
          >
            {item.image && (
              <img
                src={`/${item.image}`}
                alt={item.name}
                style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '8px' }}
              />
            )}
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, marginBottom: '4px' }}>{item.name}</p>
              <Money amount={item.price} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                style={qtyBtnStyle}
              >
                −
              </button>
              <span style={{ fontFamily: 'var(--font-mono)', minWidth: '28px', textAlign: 'center' }}>
                {item.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.productId, Math.min(item.stock, item.quantity + 1))}
                style={qtyBtnStyle}
              >
                +
              </button>
            </div>
            <div style={{ minWidth: '100px', textAlign: 'right' }}>
              <Money amount={item.price * item.quantity} />
            </div>
            <button
              onClick={() => removeItem(item.productId)}
              style={{
                background: 'none',
                border: 'none',
                color: '#EF476F',
                cursor: 'pointer',
                fontSize: '1.1rem',
                padding: '4px',
              }}
              title="Remove"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
        }}
      >
        <div style={rowStyle}>
          <span>Subtotal</span>
          <Money amount={sub} />
        </div>
        <div style={rowStyle}>
          <span>Shipping</span>
          {shipping === 0 ? (
            <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span>
          ) : (
            <Money amount={shipping} />
          )}
        </div>
        {sub < FREE_SHIPPING && (
          <p style={{ fontSize: '0.82rem', color: '#5a7a85', marginBottom: '12px' }}>
            Add <Money amount={FREE_SHIPPING - sub} /> more for free shipping
          </p>
        )}
        <div
          style={{
            ...rowStyle,
            fontWeight: 700,
            fontSize: '1.1rem',
            borderTop: '1px solid #F0F4F5',
            paddingTop: '12px',
            marginTop: '8px',
          }}
        >
          <span>Total</span>
          <Money amount={total} />
        </div>

        <button
          onClick={() => navigate('/checkout')}
          style={{
            width: '100%',
            background: '#073B4C',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '12px',
            fontWeight: 700,
            fontSize: '1rem',
            marginTop: '16px',
            cursor: 'pointer',
          }}
        >
          Proceed to checkout
        </button>
      </div>
    </div>
  )
}

const qtyBtnStyle: React.CSSProperties = {
  width: '28px',
  height: '28px',
  borderRadius: '6px',
  border: '1.5px solid #d0dde0',
  background: 'white',
  fontSize: '1rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const rowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '12px',
  fontSize: '0.95rem',
}
