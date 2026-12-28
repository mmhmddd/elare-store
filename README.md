# Elare Store 🌸

E-commerce store for **Elare** (@elare.eg) — makeup & perfumes.
Angular 17 frontend + Node.js/Express + MongoDB backend.

## Structure
- `Frontend/` — Angular 17 storefront + admin dashboard
- `Backend/` — Express REST API (products, orders, auth, settings, uploads)

## Run locally
Backend (needs MongoDB local or Atlas):
```bash
cd Backend
cp .env.example .env   # set MONGO_URI and JWT_SECRET
npm install
npm run seed           # admin + settings + 12 sample products
npm run dev            # http://localhost:5000
```
Frontend:
```bash
cd Frontend
npm install
npx ng serve           # http://localhost:4200
```
The storefront also demos standalone with seed data if the API is down.

## Admin
- URL: http://localhost:4200/admin/login
- Email: `admin@elare.eg` · Password: `admin123` (change before going live)
- Manage products (images, shades, stock, in/out of stock, offers, add-ons),
  orders (payment screenshot, status), and settings (InstaPay / Vodafone Cash
  numbers & QR, shipping fee, free-delivery threshold).

## Notes / placeholders to replace
- Seed products & Unsplash photos are samples — replace from the dashboard.
- Payment numbers are placeholders (`01000000000`) — set real InstaPay /
  Vodafone Cash numbers + QR in Admin → Settings.
- Shipping defaults: EGP 60, free over EGP 1,500 (editable in settings).
