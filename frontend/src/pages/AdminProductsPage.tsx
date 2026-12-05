import { useEffect, useState } from 'react'
import { api, Product } from '../api/client'
import { GradeBadge } from '../components/GradeBadge'
import { Money } from '../components/Money'

type FormData = {
  id: string
  name: string
  category: string
  grade: string
  battery: string
  price: string
  stock: string
  image: string
  description: string
}

const EMPTY_FORM: FormData = {
  id: '', name: '', category: 'laptop', grade: 'A',
  battery: '', price: '', stock: '', image: '', description: '',
}

const CATEGORIES = [
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Phone' },
  { slug: 'may-tinh-bang', name: 'Tablet' },
  { slug: 'phu-kien', name: 'Accessory' },
]

const GRADES = ['A', 'B', 'C', 'Parts']
const SEED_IMAGES = [
  'images/macbook-air-m1.jpg',
  'images/thinkpad-t14.jpg',
  'images/dell-xps-13.jpg',
  'images/iphone-13-pro.jpg',
  'images/pixel-6.jpg',
  'images/fairphone-4.jpg',
  'images/ipad-9th-generation.jpg',
  'images/galaxy-tab-s8-ultra.jpg',
  'images/usb-c-charger-20w.jpg',
  'images/airpods-pro.jpg',
]

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [error, setError] = useState('')

  function load() {
    api.getProducts().then(setProducts).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditId(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditId(p.id)
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery !== null ? String(p.battery) : '',
      price: String(p.price),
      stock: String(p.stock),
      image: p.image || '',
      description: p.description || '',
    })
    setError('')
    setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.price || !form.stock) {
      setError('Name, price and stock are required')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name,
        category: form.category,
        grade: form.grade,
        battery: form.battery ? parseInt(form.battery) : null,
        price: parseInt(form.price),
        stock: parseInt(form.stock),
        image: form.image || null,
        description: form.description || null,
      }
      if (editId) {
        await api.updateProduct(editId, payload)
      } else {
        await api.createProduct({ id: form.id || undefined, ...payload })
      }
      setShowForm(false)
      load()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteProduct(id)
      setDeleteConfirm(null)
      load()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Products</h1>
        <button onClick={openCreate} style={primaryBtnStyle}>+ Add product</button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false) }}
        >
          <div
            style={{
              background: 'white', borderRadius: '16px', padding: '28px 32px',
              width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto',
              boxShadow: '0 8px 32px rgba(7,59,76,0.18)',
            }}
          >
            <h2 style={{ fontWeight: 700, marginBottom: '20px' }}>{editId ? 'Edit product' : 'New product'}</h2>
            <form onSubmit={handleSave}>
              {!editId && (
                <Field label="ID (optional)">
                  <input style={inputStyle} value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="Leave blank to auto-generate" />
                </Field>
              )}
              <Field label="Name *">
                <input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </Field>
              <Field label="Category">
                <select style={inputStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Grade">
                <select style={inputStyle} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>
                  {GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </Field>
              <Field label="Battery % (leave blank for accessories)">
                <input style={inputStyle} type="number" min="0" max="100" value={form.battery} onChange={(e) => setForm({ ...form, battery: e.target.value })} />
              </Field>
              <Field label="Price (VND) *">
                <input style={inputStyle} type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </Field>
              <Field label="Stock *">
                <input style={inputStyle} type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
              </Field>
              <Field label="Image">
                <select style={inputStyle} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}>
                  <option value="">No image</option>
                  {SEED_IMAGES.map((img) => <option key={img} value={img}>{img.split('/').pop()}</option>)}
                </select>
              </Field>
              <Field label="Description">
                <textarea
                  style={{ ...inputStyle, minHeight: '70px', resize: 'vertical' }}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>

              {error && <p style={{ color: '#EF476F', fontSize: '0.85rem', marginBottom: '12px' }}>{error}</p>}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} style={secondaryBtnStyle}>Cancel</button>
                <button type="submit" disabled={saving} style={primaryBtnStyle}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '28px 32px', maxWidth: '380px', textAlign: 'center', boxShadow: '0 8px 32px rgba(7,59,76,0.18)' }}>
            <p style={{ marginBottom: '20px' }}>Delete this product?</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={() => setDeleteConfirm(null)} style={secondaryBtnStyle}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ ...primaryBtnStyle, background: '#EF476F' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {loading ? <p>Loading...</p> : (
        <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(7,59,76,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#F0F4F5' }}>
                {['Image', 'Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', 'Actions'].map((h) => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #F0F4F5' }}>
                  <td style={tdStyle}>
                    {p.image ? <img src={`/${p.image}`} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} /> : '—'}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{p.name}</td>
                  <td style={tdStyle}>{p.category}</td>
                  <td style={tdStyle}><GradeBadge grade={p.grade} /></td>
                  <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)' }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                  <td style={tdStyle}><Money amount={p.price} /></td>
                  <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)' }}>{p.stock}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => openEdit(p)} style={editBtnStyle}>Edit</button>
                      <button onClick={() => setDeleteConfirm(p.id)} style={deleteBtnStyle}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '4px' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 10px', borderRadius: '7px',
  border: '1.5px solid #d0dde0', fontSize: '0.9rem', outline: 'none', color: '#073B4C',
}
const primaryBtnStyle: React.CSSProperties = {
  background: '#073B4C', color: 'white', border: 'none',
  borderRadius: '8px', padding: '9px 18px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
}
const secondaryBtnStyle: React.CSSProperties = {
  background: 'white', color: '#073B4C', border: '1.5px solid #d0dde0',
  borderRadius: '8px', padding: '9px 18px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
}
const editBtnStyle: React.CSSProperties = {
  background: '#F0F4F5', color: '#073B4C', border: 'none',
  borderRadius: '6px', padding: '5px 12px', fontSize: '0.82rem', cursor: 'pointer', fontWeight: 500,
}
const deleteBtnStyle: React.CSSProperties = {
  background: '#FEE2E2', color: '#EF476F', border: 'none',
  borderRadius: '6px', padding: '5px 12px', fontSize: '0.82rem', cursor: 'pointer', fontWeight: 500,
}
const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '12px 16px', fontWeight: 600,
  fontSize: '0.82rem', color: '#5a7a85', letterSpacing: '0.03em',
}
const tdStyle: React.CSSProperties = { padding: '12px 16px', color: '#073B4C' }
