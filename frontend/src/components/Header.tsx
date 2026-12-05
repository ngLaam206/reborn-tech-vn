import { Link, useLocation } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'

export function Header() {
  const totalItems = useCartStore((s) => s.totalItems())
  const location = useLocation()

  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <header
      style={{
        background: '#073B4C',
        color: '#CDD8DB',
        padding: '0 24px',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link
        to="/"
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.3rem',
          color: '#06D6A0',
          fontWeight: 400,
          letterSpacing: '0.01em',
        }}
      >
        Take Ownership
      </Link>

      <nav style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        {isAdmin ? (
          <>
            <Link to="/admin/products" style={navLinkStyle(location.pathname === '/admin/products')}>Products</Link>
            <Link to="/admin/orders" style={navLinkStyle(location.pathname === '/admin/orders')}>Orders</Link>
            <Link to="/" style={{ ...navLinkStyle(false), color: '#FFC145' }}>← Store</Link>
          </>
        ) : (
          <>
            <Link to="/" style={navLinkStyle(location.pathname === '/')}>Shop</Link>
            <Link to="/admin/products" style={{ ...navLinkStyle(false), fontSize: '0.85rem', opacity: 0.7 }}>Admin</Link>
            <Link
              to="/cart"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: totalItems > 0 ? '#06D6A0' : 'rgba(255,255,255,0.1)',
                color: totalItems > 0 ? '#073B4C' : '#CDD8DB',
                padding: '6px 14px',
                borderRadius: '999px',
                fontWeight: 600,
                fontSize: '0.9rem',
                transition: 'all 0.2s',
              }}
            >
              <span>Cart</span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  minWidth: '20px',
                  textAlign: 'center',
                }}
              >
                {totalItems}
              </span>
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}

function navLinkStyle(active: boolean) {
  return {
    color: active ? '#06D6A0' : '#CDD8DB',
    fontWeight: active ? 600 : 400,
    fontSize: '0.95rem',
    transition: 'color 0.15s',
  } as React.CSSProperties
}
