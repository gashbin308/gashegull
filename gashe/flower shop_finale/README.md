# Flower Shop

Responsive Kurdish (Sorani), Arabic, and English flower shop with persistent light/dark themes, an Express REST API, SQLite storage, and a protected admin dashboard.

## Requirements

- Node.js 22.13 or newer (uses the built-in `node:sqlite` module)
- npm

## Run locally

**Easiest on Windows:** double-click [`run.bat`](./run.bat). It installs dependencies if needed, creates `.env` or replaces missing/example credentials while preserving valid settings, seeds the database, starts the server, and opens the storefront. If it generates an admin password, it is shown in the launcher window and saved in `.env`. Keep the server window open.

To run it manually from this directory:

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` before seeding:

- Replace `JWT_SECRET` with a private random value (for example: `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`).
- Change `ADMIN_PASSWORD` to a unique password of at least 9 characters; a longer password is safer. The seed command refuses the example placeholder.
- `ADMIN_USERNAME` defaults to `admin`; change it if desired.
- `SEED_STOCK_QTY=10` is a local development starting quantity for catalog entries. Review and set real stock quantities in the admin panel before taking live orders.

Then initialize the database and start the site:

```powershell
npm run seed
npm start
```

- Storefront: <http://localhost:3000/home.html>
- Admin panel: <http://localhost:3000/admin.html>
- SQLite file: `server/data/flower-shop.sqlite`
- Uploaded product photos: `server/uploads/`

The seed is safe to rerun: it updates catalog text and prices without resetting existing product stock or duplicating records. Orders always use database prices and stock inside a transaction. The first admin account is created from `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env`; there is no committed admin password.

The website and API use the same origin, so CORS is not needed for normal use. Set `CORS_ORIGIN` to a comma-separated origin allow-list only if an approved separate frontend must access the API.

## API reference

Public:

- `GET /api/products` — optional `search`, `category`, `type`, `sort=price_asc|price_desc|newest`, and `featured=true`
- `GET /api/products/:id`
- `GET /api/articles`, `GET /api/articles/:id`
- `GET /api/videos`, `GET /api/team`, `GET /api/promotions`
- `POST /api/orders` — `{ customer_name, phone, city_address, notes, items: [{ product_id, quantity }] }`
- `POST /api/contact` — `{ name, contact_info, subject, message }`

Admin authentication uses an HTTP-only, SameSite=Strict JWT cookie:

- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`
- `GET /api/admin/stats`
- Product CRUD: `/api/admin/products` (image upload uses multipart field `image`)
- Article CRUD: `/api/admin/articles`
- Video CRUD: `/api/admin/videos`
- Promotion CRUD: `/api/admin/promotions`
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`
- `GET /api/admin/messages`, `PATCH /api/admin/messages/:id`, `DELETE /api/admin/messages/:id`

Mutating endpoints validate input; order totals and stock changes are calculated only on the server. Login, order, and contact endpoints are rate-limited.

## Tests

Run the API integration test, which seeds an isolated temporary database and verifies public reads, idempotent seeding, authentication, server-calculated orders/stock, contact messages, admin status updates, and image uploads:

```powershell
npm test
```
