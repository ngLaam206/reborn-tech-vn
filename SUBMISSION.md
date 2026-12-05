# Take Ownership — Submission

## App URL

http://localhost:5173

## How to run

```bash
npm install
npm run dev
```

## Finished features

### Required
- Home page: product grid with photo, name, price, grade badge, battery bar + number
- Search by name (case-insensitive), filter by category, filter by grade
- Product page: photo, description, grade + meaning, battery bar, stock, quantity picker, add to cart
- Cart: quantity change, remove, subtotal, shipping, total
- Checkout: name/phone/email/address form with validation; places order; confirmation page with order code
- Admin products: table with grade + battery, add product, edit product, delete product (with confirmation)
- Admin orders: table newest first, expandable rows, change order status

### Extras
- Sort products by price (low/high) and by battery
- Cart persists on browser refresh (Zustand persist middleware)
- Checkout validates phone (10 digits starting with 0) and email format
- Delete product with confirmation dialog
- Change order status; cancelling restores stock
- Grade badge colors: A=Sea Green, B=Marigold, C=Coral, Parts=Raspberry

## Stack

- **Frontend**: React 18, Vite, TypeScript, React Router, Zustand
- **Backend**: Python 3.12, FastAPI, SQLAlchemy Core, SQLite
- **Tests**: Vitest (frontend), pytest (backend), Playwright (E2E)
- **Dev**: uv (Python), concurrently (run both servers)

## Notes

- Backend on port 8000, frontend on port 5173
- Vite proxies `/api` and `/images` to `http://localhost:8000`
- Database auto-seeded from `seed/seed-products.json` on first run
- `npm run seed` resets to sample data
