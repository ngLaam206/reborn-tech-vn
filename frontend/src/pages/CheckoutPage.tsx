import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../store/cartStore'
import { api } from '../api/client'
import { formatVND } from '../utils/format'

interface FormData {
  name: string
  phone: string
  email: string
  address: string
}

interface Errors {
  name?: string
  phone?: string
  email?: string
  address?: string
}

function validate(data: FormData): Errors {
  const errors: Errors = {}
  if (!data.name.trim()) errors.name = 'Vui lòng nhập họ tên'
  if (!data.phone.trim()) errors.phone = 'Vui lòng nhập số điện thoại'
  else if (!/^0\d{9}$/.test(data.phone.trim())) errors.phone = 'Số điện thoại phải có 10 chữ số bắt đầu bằng 0'
  if (!data.email.trim()) errors.email = 'Vui lòng nhập email'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = 'Email không hợp lệ'
  if (!data.address.trim()) errors.address = 'Vui lòng nhập địa chỉ'
  return errors
}

export default function CheckoutPage() {
  const { items, subtotal, shipping, total, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormData>({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  if (items.length === 0) {
    navigate('/')
    return null
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name as keyof Errors]) setErrors(e => ({ ...e, [name]: undefined }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    setApiError('')
    try {
      const result = await api.orders.create({
        customer_name: form.name.trim(),
        customer_phone: form.phone.trim(),
        customer_email: form.email.trim(),
        customer_address: form.address.trim(),
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      clear()
      navigate(`/order-confirm/${result.id}`, { state: result })
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = (hasError: boolean) => ({
    width: '100%', padding: '10px 12px', borderRadius: 8,
    border: `1.5px solid ${hasError ? '#EF476F' : '#CDD8DB'}`,
    fontSize: '0.9rem', fontFamily: 'inherit', outline: 'none',
  })

  return (
    <main style={{ maxWidth: 700, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>Đặt hàng</h1>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', padding: '1.5rem', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Thông tin nhận hàng</h2>
          {(['name', 'phone', 'email', 'address'] as const).map(field => (
            <div key={field} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4, color: '#073B4C' }}>
                {field === 'name' ? 'Họ tên' : field === 'phone' ? 'Số điện thoại' : field === 'email' ? 'Email' : 'Địa chỉ'}
              </label>
              {field === 'address'
                ? <textarea name={field} value={form[field]} onChange={handleChange} rows={2}
                    style={{ ...inputStyle(!!errors[field]), resize: 'vertical' }} />
                : <input type={field === 'email' ? 'email' : 'text'} name={field} value={form[field]} onChange={handleChange}
                    style={inputStyle(!!errors[field])} />}
              {errors[field] && <p style={{ color: '#EF476F', fontSize: '0.78rem', marginTop: 4 }}>{errors[field]}</p>}
            </div>
          ))}
        </div>

        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', padding: '1.25rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
            <span>Tạm tính ({items.reduce((s, i) => s + i.quantity, 0)} sản phẩm)</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.9rem' }}>
            <span>Phí giao hàng</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', color: shipping === 0 ? '#06D6A0' : undefined }}>
              {shipping === 0 ? 'Miễn phí' : formatVND(shipping)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #F0F4F5', fontWeight: 800, fontSize: '1.1rem' }}>
            <span>Tổng cộng</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(total)}</span>
          </div>
        </div>

        {apiError && <p style={{ color: '#EF476F', marginBottom: 12, fontSize: '0.9rem' }}>⚠️ {apiError}</p>}

        <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: loading ? '#CDD8DB' : '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
          {loading ? 'Đang xử lý...' : 'Đặt hàng'}
        </button>
      </form>
    </main>
  )
}
