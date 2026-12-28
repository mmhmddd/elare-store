# Elaré Store — Frontend

Angular 17 standalone-components storefront + admin for Elaré 🌸 (makeup & perfumes).
Cream `#f6f4e9` + brown `#4b380f` + soft pink `#f3d9dc/#e8b4bc`, Playfair Display + Jost.

## Run
```bash
npm install
npx ng serve        # http://localhost:4200
npx ng build        # production build -> dist/frontend/browser
```
API base URL: `src/environments/environment.ts` → `apiUrl: 'http://localhost:5000/api'`.

## Routes
- `/` home (hero, category tiles, featured, offers, story, newsletter)
- `/shop/:category` — `makeup` | `perfumes` | `offers` | `all` (subcategory chips, search, sort)
- `/product/:id` — gallery, shade selector (changes images/stock), qty, related
- `/cart` + cart drawer (free-delivery progress, "Complete your routine" add-ons)
- `/checkout` — InstaPay / Vodafone Cash (number + QR from settings), payment-screenshot upload, confirmation
- `/help/:page` — `contact` | `shipping` | `returns`
- `/admin/login`, `/admin` (guarded) — dashboard, product CRUD + image upload + shades editor + toggles, orders + status, settings

## API contract used
`GET /products?category=&subcategory=&search=&offer=&featured=&addon=`, `GET /products/:id`,
`POST/PUT/DELETE /products` (Bearer JWT), `POST /upload` (multipart `images` → `{urls}`),
`POST /orders`, `GET /orders`, `GET /orders/:id`, `PATCH /orders/:id/status`,
`POST /auth/login` → `{token}`, `GET/PUT /settings`.
Responses may be bare or wrapped (`{products}`, `{product}`, `{order}`, `{orders}`, `{settings}`) — both handled.
Relative image paths (e.g. `/uploads/x.jpg`) are resolved against the API origin.
`paymentMethod` values sent: `instapay` | `vodafone`. Order statuses: pending/confirmed/shipped/delivered/cancelled.

## Offline / demo fallback
If the API is unreachable, storefront product/settings reads fall back to bundled seed data
(`src/app/seed.ts`, 12 products) and checkout confirms locally with a clear "demo mode" notice.
Admin reads/actions do **not** fall back — they show a clear "cannot reach the API" error.
Cart persists in `localStorage` (`elare_cart`); admin JWT in `elare_token`.

## Placeholders to replace
- Seed product photos are Unsplash stock images; seed payment numbers are `0100 000 0000`.
- Real numbers/QR/shipping are edited in Admin → Settings once the backend is up.
- Newsletter join is front-end only (no endpoint in contract).
