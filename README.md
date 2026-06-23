# Orakzai Garments — Backend

Node.js + Express backend for the Orakzai Garments store (Sangher, Hangu).
Includes the storefront frontend (served as static files), product API,
checkout/orders API, and an admin panel for managing products and orders.

## Stack

- **Server:** Express
- **Data storage:** JSON files under `/data` (no database server to install —
  works anywhere Node runs, including cheap shared hosting). Swappable later
  for MySQL/Postgres without changing the route logic much.
- **Auth:** Session-based admin login (`express-session`), passwords hashed
  with `bcryptjs`.
- **Uploads:** `multer` handles product image uploads from the admin panel.

## Setup

```bash
cd backend
npm install
npm run seed     # creates 12 starter products + the admin account
npm start         # runs on http://localhost:3000
```

Default admin login (change this after first login — see "Changing the admin
password" below):

- **URL:** `http://localhost:3000/admin/login.html`
- **Username:** `admin`
- **Password:** `orakzai2026`

## Project structure

```
backend/
  server.js              entry point — sets up Express, sessions, routes
  db.js                  JSON-file data layer (read/write helpers)
  seed.js                seeds starter products + admin account
  generate-placeholders.js  generates the on-brand SVG product images
  routes/
    auth.js              admin login/logout/session check
    products.js          public product listing + admin product CRUD
    orders.js            checkout (place order) + admin order management
  data/                  JSON "database" files (products, orders, admins)
  public/                the frontend (served as static files by Express)
```

## API reference

### Products
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | — | List products. Query params: `category`, `q`, `sort` |
| GET | `/api/products/:id` | — | Get one product |
| POST | `/api/products` | admin | Create product (multipart/form-data, supports `image` file) |
| PUT | `/api/products/:id` | admin | Update product |
| DELETE | `/api/products/:id` | admin | Delete product |

### Orders
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/orders` | — | Place an order (checkout) |
| GET | `/api/orders/track/:ref` | — | Look up an order by reference |
| GET | `/api/orders` | admin | List all orders |
| PATCH | `/api/orders/:id` | admin | Update order status |

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/login` | `{ username, password }` |
| POST | `/api/auth/logout` | — |
| GET | `/api/auth/me` | Check current session |

## Changing the admin password

Quickest way — open a Node shell in the `backend` folder:

```bash
node -e "
const bcrypt = require('bcryptjs');
const db = require('./db');
const hash = bcrypt.hashSync('YOUR-NEW-PASSWORD', 10);
db.update('admins', 1, { passwordHash: hash });
console.log('Password updated.');
"
```

## Environment variables (optional)

Create a `.env` file in `backend/` if you want to override defaults:

```
PORT=3000
SESSION_SECRET=replace-with-a-long-random-string
```

**Important:** set a real `SESSION_SECRET` before deploying this anywhere
public — the default value in the code is only for local development.

## Notes on the data layer

Each "table" (`products`, `orders`, `admins`) lives in its own JSON file in
`/data`, written atomically (write to a temp file, then rename) to avoid
corruption. This is enough for a single small shop's traffic. If the store
grows and you want a real database later, only `db.js` needs to change —
the routes call generic methods (`db.all`, `db.find`, `db.insert`, etc.) that
can be re-implemented against Postgres/MySQL without touching route code.
