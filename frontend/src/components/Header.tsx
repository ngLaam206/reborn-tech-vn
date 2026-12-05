import { Link } from 'react-router-dom'
import { useCart } from '../store/cartStore'

export default function Header() {
  const { totalCount } = useCart()

  return (
    <header style={{
      background: '#073B4C',
      color: '#CDD8DB',
      padding: '0 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 56,
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <Link to="/" style={{ fontWeight: 700, fontSize: '1.1rem', color: '#06D6A0', letterSpacing: '-0.3px' }}>
        Take Ownership
      </Link>
      <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', fontSize: '0.9rem' }}>
        <Link to="/" style={{ color: '#CDD8DB' }}>Cửa hàng</Link>
        <Link to="/admin/products" style={{ color: '#CDD8DB' }}>Admin</Link>
        <Link to="/cart" style={{
          position: 'relative',
          background: '#06D6A0',
          color: '#073B4C',
          fontWeight: 700,
          padding: '6px 14px',
          borderRadius: 999,
          fontSize: '0.85rem',
        }}>
          🛒 Giỏ hàng
          {totalCount > 0 && (
            <span style={{
              position: 'absolute',
              top: -6,
              right: -6,
              background: '#EF476F',
              color: '#fff',
              borderRadius: '50%',
              width: 20,
              height: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem',
              fontWeight: 700,
            }}>
              {totalCount}
            </span>
          )}
        </Link>
      </nav>
    </header>
  )
}
