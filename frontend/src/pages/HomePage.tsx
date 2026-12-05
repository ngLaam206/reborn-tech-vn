import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Product } from '../types'
import GradeBadge from '../components/GradeBadge'
import { formatVND } from '../utils/format'

const CATEGORIES = [
  { slug: '', name: 'Tất cả' },
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
]
const GRADES = ['', 'A', 'B', 'C', 'Parts']

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')

  useEffect(() => {
    api.products.list().then(setProducts)
  }, [])

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = !category || p.category === category
    const matchGrade = !grade || p.grade === grade
    return matchSearch && matchCat && matchGrade
  })

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem', color: '#073B4C' }}>
        Thiết bị đã qua sử dụng
      </h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Tìm theo tên..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: '8px 14px', borderRadius: 8, border: '1.5px solid #CDD8DB', fontSize: '0.9rem', flex: 1, minWidth: 200, fontFamily: 'inherit' }}
        />
        <select value={category} onChange={e => setCategory(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #CDD8DB', fontSize: '0.9rem', fontFamily: 'inherit' }}>
          {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #CDD8DB', fontSize: '0.9rem', fontFamily: 'inherit' }}>
          {GRADES.map(g => <option key={g} value={g}>{g || 'Tất cả grade'}</option>)}
        </select>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
        {filtered.map(p => (
          <Link key={p.id} to={`/products/${p.id}`} style={{ textDecoration: 'none' }}>
            <div style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(7,59,76,.08)',
              overflow: 'hidden',
              transition: 'transform .15s, box-shadow .15s',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(7,59,76,.12)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(7,59,76,.08)' }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/3', background: '#F0F4F5', overflow: 'hidden' }}>
                {p.image ? (
                  <img src={`/${p.image}`} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>📦</div>
                )}
                {p.stock === 0 && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(7,59,76,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>Hết hàng</span>
                  </div>
                )}
              </div>
              <div style={{ padding: '0.9rem 1rem' }}>
                <div style={{ marginBottom: 6 }}><GradeBadge grade={p.grade} /></div>
                <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4, color: '#073B4C' }}>{p.name}</p>
                {p.battery !== null && (
                  <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: 6 }}>Pin: {p.battery}%</p>
                )}
                <p style={{ fontWeight: 700, fontSize: '1rem', fontFamily: 'JetBrains Mono, monospace', color: '#073B4C' }}>
                  {formatVND(p.price)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p style={{ textAlign: 'center', color: '#6b7280', marginTop: '3rem' }}>Không tìm thấy sản phẩm.</p>
      )}
    </main>
  )
}
