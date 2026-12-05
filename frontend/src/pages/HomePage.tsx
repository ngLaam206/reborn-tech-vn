import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, Product } from '../api/client'
import { GradeBadge } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { Money } from '../components/Money'

const CATEGORIES = [
  { slug: '', name: 'All' },
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Phone' },
  { slug: 'may-tinh-bang', name: 'Tablet' },
  { slug: 'phu-kien', name: 'Accessory' },
]

const GRADES = ['', 'A', 'B', 'C', 'Parts']

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sortBy, setSortBy] = useState('')

  useEffect(() => {
    api.getProducts().then(setProducts).finally(() => setLoading(false))
  }, [])

  const filtered = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => !category || p.category === category)
    .filter((p) => !grade || p.grade === grade)
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price
      if (sortBy === 'price_desc') return b.price - a.price
      if (sortBy === 'battery') return (b.battery ?? 0) - (a.battery ?? 0)
      return 0
    })

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '8px' }}>
          Refurbished Devices
        </h1>
        <p style={{ color: '#5a7a85', fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>
          Every device checked, graded, and ready to use
        </p>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '28px',
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={selectStyle}>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value)} style={selectStyle}>
          <option value="">All grades</option>
          {GRADES.filter(Boolean).map((g) => (
            <option key={g} value={g}>Grade {g}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={selectStyle}>
          <option value="">Default order</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="battery">Battery: best first</option>
        </select>
      </div>

      {loading && <p>Loading...</p>}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '24px',
        }}
      >
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <p style={{ color: '#5a7a85', marginTop: '32px' }}>No products found.</p>
      )}
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0

  return (
    <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(7,59,76,0.08)',
          transition: 'transform 0.15s, box-shadow 0.15s',
          cursor: 'pointer',
          opacity: soldOut ? 0.75 : 1,
        }}
        onMouseEnter={(e) => {
          if (!soldOut) {
            (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
            ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(7,59,76,0.14)'
          }
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLDivElement).style.transform = ''
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(7,59,76,0.08)'
        }}
      >
        <div
          style={{
            position: 'relative',
            height: '180px',
            background: '#F0F4F5',
            overflow: 'hidden',
          }}
        >
          {product.image ? (
            <img
              src={`/${product.image}`}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#aaa',
                fontSize: '2rem',
              }}
            >
              📦
            </div>
          )}
          {soldOut && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(7,59,76,0.55)',
              }}
            >
              <span
                style={{
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '1rem',
                  letterSpacing: '0.08em',
                  background: '#EF476F',
                  padding: '4px 14px',
                  borderRadius: '999px',
                }}
              >
                Sold out
              </span>
            </div>
          )}
        </div>

        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <GradeBadge grade={product.grade} />
          </div>
          <h3
            style={{
              fontSize: '0.97rem',
              fontWeight: 600,
              marginBottom: '8px',
              color: '#073B4C',
              lineHeight: 1.3,
            }}
          >
            {product.name}
          </h3>
          {product.battery !== null && (
            <div style={{ marginBottom: '10px' }}>
              <BatteryBar percent={product.battery} />
            </div>
          )}
          <Money
            amount={product.price}
            className="price"
          />
        </div>
      </div>
    </Link>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '8px 14px',
  borderRadius: '8px',
  border: '1.5px solid #d0dde0',
  fontSize: '0.9rem',
  outline: 'none',
  minWidth: '200px',
  background: 'white',
  color: '#073B4C',
}

const selectStyle: React.CSSProperties = {
  padding: '8px 14px',
  borderRadius: '8px',
  border: '1.5px solid #d0dde0',
  fontSize: '0.9rem',
  outline: 'none',
  background: 'white',
  color: '#073B4C',
  cursor: 'pointer',
}
