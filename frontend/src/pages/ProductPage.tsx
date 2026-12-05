import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, Product } from '../api/client'
import { GradeBadge, GRADE_COLORS } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { Money } from '../components/Money'
import { useCartStore } from '../store/cartStore'

const GRADE_MEANINGS: Record<string, string> = {
  A: 'Like new — no visible wear',
  B: 'Light wear — minor scratches only',
  C: 'Visible wear — scratches or scuffs',
  Parts: 'For parts only — not fully functional',
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const addItem = useCartStore((s) => s.addItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)

  useEffect(() => {
    if (!id) return
    api.getProduct(id)
      .then(setProduct)
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ padding: '32px' }}>Loading...</div>
  if (!product) return null

  const soldOut = product.stock === 0

  function handleAddToCart() {
    if (!product || soldOut) return
    // Add once then set exact quantity
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
    })
    updateQuantity(product.id, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          background: 'none',
          border: 'none',
          color: '#5a7a85',
          cursor: 'pointer',
          marginBottom: '24px',
          fontSize: '0.9rem',
        }}
      >
        ← Back
      </button>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
          background: 'white',
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 2px 12px rgba(7,59,76,0.08)',
        }}
      >
        {/* Image */}
        <div
          style={{
            borderRadius: '12px',
            overflow: 'hidden',
            background: '#F0F4F5',
            aspectRatio: '1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {product.image ? (
            <img
              src={`/${product.image}`}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <span style={{ fontSize: '4rem' }}>📦</span>
          )}
        </div>

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>
              {product.name}
            </h1>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <GradeBadge grade={product.grade} />
            </div>
          </div>

          {/* Grade meaning */}
          <div
            style={{
              background: '#F0F4F5',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '0.88rem',
              color: '#5a7a85',
            }}
          >
            <strong style={{ color: '#073B4C' }}>Condition:</strong>{' '}
            {GRADE_MEANINGS[product.grade] || product.grade}
          </div>

          {/* Battery */}
          {product.battery !== null && (
            <div>
              <p style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: '6px' }}>
                Battery health
              </p>
              <BatteryBar percent={product.battery} />
            </div>
          )}

          {/* Description */}
          {product.description && (
            <p style={{ color: '#073B4C', lineHeight: 1.6, fontSize: '0.95rem' }}>
              {product.description}
            </p>
          )}

          {/* Price */}
          <div>
            <p style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: '4px' }}>Price</p>
            <Money amount={product.price} />
          </div>

          {/* Stock */}
          <p style={{ fontSize: '0.88rem', color: soldOut ? '#EF476F' : '#06D6A0', fontWeight: 600 }}>
            {soldOut ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          {/* Quantity + Add to cart */}
          {!soldOut && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={qtyBtnStyle}
                >
                  −
                </button>
                <span style={{ fontFamily: 'var(--font-mono)', minWidth: '28px', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  style={qtyBtnStyle}
                >
                  +
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                style={{
                  background: added ? '#06D6A0' : '#073B4C',
                  color: added ? '#073B4C' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 24px',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  transition: 'all 0.2s',
                }}
              >
                {added ? 'Added!' : 'Add to cart'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const qtyBtnStyle: React.CSSProperties = {
  width: '32px',
  height: '32px',
  borderRadius: '8px',
  border: '1.5px solid #d0dde0',
  background: 'white',
  fontSize: '1.1rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
}
