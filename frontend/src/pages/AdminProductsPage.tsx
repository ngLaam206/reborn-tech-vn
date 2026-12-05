import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Product } from '../types'
import GradeBadge from '../components/GradeBadge'
import { formatVND } from '../utils/format'

const EMPTY: Omit<Product, 'id'> = { name: '', category: 'laptop', grade: 'A', battery: null, price: 0, stock: 0, image: null, description: '' }
const GRADES = ['A', 'B', 'C', 'Parts']
const CATEGORIES = [
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
]

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  function reload() { api.products.list().then(setProducts) }
  useEffect(() => { reload() }, [])

  function openNew() { setEditing(null); setForm(EMPTY); setShowForm(true) }
  function openEdit(p: Product) { setEditing(p); setForm({ name: p.name, category: p.category, grade: p.grade, battery: p.battery, price: p.price, stock: p.stock, image: p.image, description: p.description }); setShowForm(true) }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) await api.products.update(editing.id, form)
      else await api.products.create(form)
      reload(); setShowForm(false)
    } finally { setSaving(false) }
  }

  const inp = (hasErr = false) => ({ width: '100%', padding: '8px 10px', borderRadius: 7, border: `1.5px solid ${hasErr ? '#EF476F' : '#CDD8DB'}`, fontSize: '0.88rem', fontFamily: 'inherit' })

  return (
    <main style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Admin — Sản phẩm</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <a href="/admin/orders" style={{ padding: '8px 16px', background: '#F0F4F5', borderRadius: 8, fontWeight: 600, fontSize: '0.85rem', color: '#073B4C' }}>Đơn hàng</a>
          <button onClick={openNew} style={{ padding: '8px 16px', background: '#06D6A0', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', color: '#073B4C' }}>+ Thêm sản phẩm</button>
        </div>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(7,59,76,.12)', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h2>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Tên sản phẩm</label>
                <input style={inp()} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Danh mục</label>
                <select style={inp()} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Grade</label>
                <select style={inp()} value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value as Product['grade'] }))}>
                  {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Pin % (để trống nếu là phụ kiện)</label>
                <input type="number" min={0} max={100} style={inp()} value={form.battery ?? ''} onChange={e => setForm(f => ({ ...f, battery: e.target.value === '' ? null : Number(e.target.value) }))} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Giá (VND)</label>
                <input type="number" min={0} style={inp()} value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} required />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Tồn kho</label>
                <input type="number" min={0} style={inp()} value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))} required />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Mô tả</label>
                <textarea rows={2} style={{ ...inp(), resize: 'vertical' }} value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: '1rem' }}>
              <button type="submit" disabled={saving} style={{ padding: '8px 20px', background: '#073B4C', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding: '8px 20px', background: '#F0F4F5', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Huỷ</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(7,59,76,.08)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ background: '#F0F4F5' }}>
              {['Sản phẩm', 'Grade', 'Pin', 'Giá', 'Tồn kho', ''].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, fontSize: '0.78rem', color: '#6b7280' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} style={{ borderTop: i > 0 ? '1px solid #F0F4F5' : 'none' }}>
                <td style={{ padding: '10px 14px', fontWeight: 600 }}>{p.name}</td>
                <td style={{ padding: '10px 14px' }}><GradeBadge grade={p.grade} /></td>
                <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(p.price)}</td>
                <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', color: p.stock === 0 ? '#EF476F' : undefined }}>{p.stock}</td>
                <td style={{ padding: '10px 14px' }}>
                  <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: '#118AB2', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'inherit' }}>Sửa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
