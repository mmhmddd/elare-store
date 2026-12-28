# Elare Store — Backend

Node.js + Express + Mongoose (MongoDB) API for the Elare e-commerce store
(makeup & perfumes). Frontend is a separate project that talks to this API.

## Run

```bash
cd Backend
cp .env.example .env     # edit MONGO_URI, JWT_SECRET, ADMIN_* as needed
npm install
npm run seed             # admin + settings defaults + 12 sample products
npm run dev              # nodemon, http://localhost:5000
# or: npm start
```

Requires a reachable MongoDB (local `mongod` or Atlas) via `MONGO_URI`.
If MongoDB is unreachable the server still starts and `GET /api/health`
reports `"db":"disconnected"`; DB-backed routes then return 500 until it connects.

**Seed admin login:** `admin@elare.eg` / `admin123`
(unless `ADMIN_EMAIL` / `ADMIN_PASSWORD` are set in `.env` — change the password before going live).

Seed notes: re-running `npm run seed` resets the product catalogue to the
samples and the admin password to the env value; existing settings are kept;
orders are never touched. Sample images are Unsplash placeholders — replace
with real photos via `POST /api/upload`.

## API

Base URL: `http://localhost:5000`. Admin routes need header
`Authorization: Bearer <token>` from login. Errors return `{ "message": "..." }`.

| Method | Route | Auth | Notes |
|---|---|---|---|
| GET | `/api/health` | – | `{status, db}` |
| GET | `/api/products?category=makeup\|perfumes&subcategory=&search=&offer=true&featured=true&addon=true` | – | Array of products, newest first |
| GET | `/api/products/:id` | – | One product |
| POST | `/api/products` | admin | Create product |
| PUT | `/api/products/:id` | admin | Update product (partial ok) |
| DELETE | `/api/products/:id` | admin | `{message, id}` |
| POST | `/api/upload` | admin | multipart field `images` (multiple, ≤10 files, ≤5 MB each, images only) → `{urls:[...]}` absolute URLs; files in `Backend/uploads/`, served at `/uploads/<file>` |
| POST | `/api/orders` | – | Checkout, see below → 201 order with `orderNumber` |
| GET | `/api/orders` | admin | All orders, newest first; optional `?status=` |
| GET | `/api/orders/:id` | admin | `:id` = Mongo `_id` or `orderNumber` |
| PATCH | `/api/orders/:id/status` | admin | Body `{status}`: `pending\|confirmed\|shipped\|delivered\|cancelled`. Cancelling restocks items |
| POST | `/api/auth/login` | – | Body `{email,password}` → `{token, admin:{email,name}}` |
| GET | `/api/settings` | – | Payment numbers/QRs, shipping, socials |
| PUT | `/api/settings` | admin | Update settings (partial ok) |

### Create order

```json
POST /api/orders
{
  "customer": { "name": "...", "phone": "...", "email": "...",
                "address": "...", "city": "...", "notes": "..." },
  "items": [ { "productId": "<id>", "shadeName": "Rose Petal", "qty": 1 } ],
  "paymentMethod": "instapay",
  "paymentScreenshot": "https://.../screenshot.jpg"
}
```

`paymentMethod` is `instapay` or `vodafone_cash`. Totals are computed
**server-side** from current product prices (client-sent prices are ignored):
`subtotal` + `shippingFee` from settings (free when
`subtotal >= freeDeliveryThreshold`) = `total`. Stock is checked and
decremented per-shade when `shadeName` is given. Response is the full order,
including `orderNumber` (e.g. `EL-20261228-A1B2`), item snapshots
(name/brand/shade/price/qty/image), `status: "pending"` and `createdAt`.

### Models

- **Product:** `name, brand, category (makeup|perfumes), subcategory, price,
  oldPrice, description, sizeMl, sizeType (mini|full), images[], shades[]
  {name,colorHex,images[],stock}, stock, inStock, isOffer, isAddon,
  isFeatured, createdAt`
- **Order:** `orderNumber, customer{name,phone,email,address,city,notes},
  items[]{productId,name,brand,shadeName,price,qty,image}, subtotal,
  shippingFee, total, paymentMethod, paymentScreenshot, status, createdAt`
- **Admin:** `name, email, passwordHash` (bcrypt)
- **Settings** (singleton): `instapayNumber, instapayQr, vodafoneNumber,
  vodafoneQr, shippingFee (default 60), freeDeliveryThreshold (default 1500),
  whatsapp, instagram`

## Structure

```
Backend/
  seed.js                  # npm run seed
  uploads/                 # uploaded images (served at /uploads)
  src/
    server.js              # entry: dotenv + DB + listen
    app.js                 # express app, CORS, static /uploads, routes
    config/db.js           # mongoose connection (graceful failure)
    models/                # Product, Order, Admin, Settings
    routes/                # product/order/auth/settings/upload routes
    controllers/           # route handlers / business logic
    middleware/            # auth.js (admin JWT), errorHandler.js
    utils/asyncHandler.js
```

## Environment

See `.env.example`: `PORT=5000`, `MONGO_URI`, `JWT_SECRET`,
`ADMIN_EMAIL`, `ADMIN_PASSWORD` (+ optional `JWT_EXPIRES_IN`, `CLIENT_URL`
comma-separated CORS allow-list; unset = allow all origins, dev only).
