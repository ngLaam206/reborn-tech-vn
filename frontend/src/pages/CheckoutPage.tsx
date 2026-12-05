import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { api } from '../api/client'
import { Money } from '../components/Money'

const FREE_SHIPPING = 500_000
const SHIPPING_FEE = 30_000

function validatePhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone)
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCartStore()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  const sub = subtotal()
  const shipping = sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE
  const total = sub + shipping

  if (items.length === 0) {
    navigate('/')
    return null
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.customer_name.trim()) e.customer_name = 'Name is required'
    if (!form.customer_phone.trim()) {
      e.customer_phone = 'Phone number is required'
    } else if (!validatePhone(form.customer_phone)) {
      e.customer_phone = 'Phone must be 10 digits starting with 0'
    }
    if (!form.customer_email.trim()) {
      e.customer_email = 'Email is required'
    } else if (!validateEmail(form.customer_email)) {
      e.customer_email = 'Invalid email address'
    }
    if (!form.customer_address.trim()) e.customer_address = 'Address is required'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSubmitting(true)
    setApiError('')
    try {
      const order = await api.createOrder({
        ...form,
        lines: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
      })
      clearCart()
      navigate('/order-confirm', { state: { order } })
    } catch (err: any) {
      setApiError(err.message || 'Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>Checkout</h1>

      <form onSubmit={handleSubmit} noValidate>
        {/* Order summary */}
        <div
          style={{
            background: 'white',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>Order summary</h2>
          {items.map((item) => (
            <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
              <span>{item.name} × {item.quantity}</span>
              <Money amount={item.price * item.quantity} />
            </div>
          ))}
          <div style={{ borderTop: '1px solid #F0F4F5', paddingTop: '10px', marginTop: '10px', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>Total</span>
            <Money amount={total} />
          </div>
          {shipping === 0 && (
            <p style={{ fontSize: '0.82rem', color: '#06D6A0', marginTop: '4px' }}>Free shipping applied</p>
          )}
        </div>

        {/* Contact form */}
        <div
          style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Contact details</h2>

          {[
            { field: 'customer_name', label: 'Full name', type: 'text' },
            { field: 'customer_phone', label: 'Phone number', type: 'tel' },
            { field: 'customer_email', label: 'Email', type: 'email' },
            { field: 'customer_address', label: 'Delivery address', type: 'text' },
          ].map(({ field, label, type }) => (
            <div key={field} style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 500, marginBottom: '4px' }}>
                {label}
              </label>
              <input
                type={type}
                value={form[field as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                style={{
                  ...inputStyle,
                  borderColor: errors[field] ? '#EF476F' : '#d0dde0',
                }}
              />
              {errors[field] && (
                <p style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: '4px' }}>{errors[field]}</p>
              )}
            </div>
          ))}

          {apiError && (
            <p style={{ color: '#EF476F', marginBottom: '12px', fontSize: '0.9rem' }}>{apiError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              background: submitting ? '#aaa' : '#073B4C',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </div>
      </form>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '8px',
  border: '1.5px solid #d0dde0',
  fontSize: '0.9rem',
  outline: 'none',
  color: '#073B4C',
}
