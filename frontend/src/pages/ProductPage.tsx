import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import type { Product } from '../types'
import GradeBadge from '../components/GradeBadge'
import { formatVND, GRADE_LABELS } from '../utils/format'
import { useCart } from '../store/cartStore'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()

  useEffect(() => {
    if (id) api.products.get(id).then(setProduct)
  }, [id])

  if (!product) return <div style={{ padding: '3rem', textAlign: 'center' }}>Đang tải...</div>

  const soldOut = product.stock === 0

  function handleAdd() {
    addItem(product!, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1rem' }}>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#06D6A0', fontWeight: 600, fontSize: '0.9rem', marginBottom: '1.5rem', cursor: 'pointer', padding: 0 }}>
        ← Quay lại
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(7,59,76,.1)', overflow: 'hidden' }}>
        <div style={{ aspectRatio: '1', background: '#F0F4F5', position: 'relative' }}>
          {product.image
            ? <img src={`/${product.image}`} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>📦</div>
          }
        </div>
        <div style={{ padding: '2rem' }}>
          <div style={{ marginBottom: 12 }}><GradeBadge grade={product.grade} /></div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 }}>{product.name}</h1>
          <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: 16 }}>{product.description}</p>

          {product.battery !== null && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: 4 }}>Pin: {product.battery}%</div>
              <div style={{ background: '#F0F4F5', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                <div style={{ width: `${product.battery}%`, height: '100%', background: product.battery > 70 ? '#06D6A0' : product.battery > 40 ? '#FFC145' : '#EF476F', borderRadius: 999 }} />
              </div>
            </div>
          )}

          <div style={{ marginBottom: 16, fontSize: '0.85rem', color: '#6b7280' }}>
            <strong>Grade {product.grade}</strong> — {GRADE_LABELS[product.grade]}
          </div>

          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'JetBrains Mono, monospace', color: '#073B4C', marginBottom: 20 }}>
            {formatVND(product.price)}
          </div>

          {soldOut ? (
            <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px 16px', borderRadius: 8, fontWeight: 600 }}>Hết hàng</div>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <label style={{ fontSize: '0.85rem', color: '#6b7280' }}>Số lượng:</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #CDD8DB', background: '#fff', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #CDD8DB', background: '#fff', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>Còn {product.stock} cái</span>
              </div>
              <button
                onClick={handleAdd}
                style={{ width: '100%', padding: '14px', background: added ? '#06D6A0' : '#073B4C', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '1rem', transition: 'background .2s', fontFamily: 'inherit' }}
              >
                {added ? '✓ Đã thêm vào giỏ!' : 'Thêm vào giỏ hàng'}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
