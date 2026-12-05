# Submission

## App URL

http://localhost:5173

## Team

- ngLaam206

## What's finished

- Home page: product grid with photos, grade badges, battery percentage, search by name, filter by category and grade
- Product page: photo, description, grade, battery bar, stock, quantity picker, add to cart
- Cart: change quantities, remove items, subtotal, shipping fee (free from 500,000 ₫), total
- Checkout: form with name, phone, email, address — validation on all fields including phone format (10 digits starting with 0) and email format
- Order confirmation page: order code and total
- Admin products: table of all products, add new product, edit existing product
- Admin orders: table of all orders newest first, with status badges
- Database auto-seeded with 10 sample devices on first run
- `npm run seed` resets to sample data

## What isn't finished

- End-to-end Playwright test (e2e/ directory not created)
- Order status change in admin
- Delete product in admin

## Extra setup

None. `npm install` then `npm run dev` starts everything.

## Stack

- Frontend: React 18 + TypeScript + Vite + React Router
- Backend: Python 3.12 + FastAPI + SQLAlchemy Core + SQLite
- Run: `npm run dev` starts both backend (port 8000) and frontend (port 5173)
