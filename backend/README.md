Backend (Express + MySQL)

Overview
- Provides REST APIs to replace static JSON files in `public/`.
- Tech: Node.js, Express, MySQL, JWT auth, role-based access.

Structure
- `src/index.ts`: App entry, routing, middleware.
- `src/config.ts`: Config from env.
- `src/db.ts`: MySQL connection pool and helpers.
- `src/middleware/*`: Auth (JWT) + Role guard.
- `src/routes/*`: Feature routes (auth, orders, users, warehouse, shipper, admin).
- `db/schema.sql`: MySQL schema v1 (simple roles in one table).
- `db/seed.sql`: Sample data for v1.
- `db/schema_v2.sql`: Normalized schema for multi-warehouse routing, shipper assignment, transfers.
- `db/seed_v2.sql`: Minimal seed for v2.
- `.env.example`: Copy to `.env` and fill in DB + JWT settings.

Run (dev)
1) Create a MySQL database and user.
2) Import schema and seed (choose one):
   - Simple v1:
     - `mysql -u <user> -p <db> < db/schema.sql`
     - `mysql -u <user> -p <db> < db/seed.sql`
   - Normalized v2 (khuyến nghị cho luồng warehouse -> warehouse -> shipper):
     - `mysql -u <user> -p <db> < db/schema_v2.sql`
     - `mysql -u <user> -p <db> < db/seed_v2.sql`
3) Copy `.env.example` to `.env` and set values.
4) Install deps and start:
   - `cd backend`
   - `npm i` (or `pnpm i`)
   - `npm run dev` (or `npm start` after build)

Environment
- `PORT`: API port (default 4000)
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`
- `JWT_SECRET`: Secret for signing tokens.
- `CORS_ORIGIN`: Frontend origin (e.g. http://localhost:3000)
- `SYSTEM_COMMISSION_PERCENT`: Platform commission percent (e.g. `25`)

API Base
- Default: `http://localhost:4000/api`

Main Endpoints
- Auth:
  - `POST /api/auth/login` { email, password } -> { token, user }
- Users (admin):
  - `GET /api/users?role=`
  - `POST /api/users` (admin)
  - `PUT /api/users/:id` (admin)
  - `DELETE /api/users/:id` (admin)
- Orders:
  - `GET /api/orders?status=&dateFrom=&dateTo=&sellerId=`
  - `GET /api/orders/:id`
  - `GET /api/orders/track/:trackingNumber` (public)
  - `POST /api/orders` (seller)
  - `PUT /api/orders/:id/status` { status, note } (role: seller/warehouse/shipper/admin by flow)
  - `POST /api/orders/:id/media` { type: 'image'|'video', url } (seller/shipper)
- Warehouse:
  - `POST /api/warehouse/receive` { trackingNumber } (warehouse)
  - `POST /api/warehouse/assign-shipper` { orderId, shipperId } (warehouse)
- Shipper:
  - `GET /api/shipper/orders?status=` (shipper)
  - `POST /api/shipper/orders/:id/status` { status, note } (shipper)
  - `GET /api/shipper/stats?from=&to=` (shipper)
- Admin:
  - `GET /api/admin/stats?from=&to=` (admin)

Notes
- File uploads are modeled as URL submissions (`order_media`), integrate storage later.
- Passwords are hashed (bcrypt). Do not return password hashes in responses.
