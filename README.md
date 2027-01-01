# Webfarm's Wear — Ecommerce Platform

**Live:** [Storefront](https://mern-ecommerce-frontend-blush.vercel.app) · [Admin panel](https://mern-ecommerce-adminpanel.vercel.app) · [API](https://mern-ecommerce-backend-mocha.vercel.app)

**A production-style, full-stack fashion ecommerce platform: React storefront, React admin panel and a modular Node.js/Express API on MySQL (Prisma) and Redis, fully containerised with Docker.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-MySQL-2D3748?logo=prisma&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

> The repository name says "MERN", but the data layer has moved from MongoDB to **MySQL via Prisma**; the rest of the stack (Express, React, Node) is unchanged.

---

## Overview

The project is three applications and a gateway:

- a customer **storefront** with catalogue, search, cart, checkout, order tracking, returns, wishlist, reviews and loyalty points;
- an **admin panel** for catalogue, orders, customers, inventory, marketing content and reports;
- a **REST API** organised into 21 domain modules, each split into routes → controllers → services → repositories;
- an **nginx gateway** that serves the storefront and API from one origin;
- a **mobile app** for Android and iOS (`mobile/`, Expo / React Native) that uses the same API. See [mobile/README.md](mobile/README.md).

It supports Cash on Delivery, Stripe and Razorpay payments, sends transactional emails, generates PDF invoices and runs background jobs such as abandoned-cart reminders.

## Key Features

### Storefront (`client/`)
- Home page with hero, promo and editor's-pick banners, category showcase, latest collection, best sellers and testimonials
- Product listing with filters, sorting, search and quick view
- Product page with image zoom, related products, "frequently bought together", recently viewed, reviews with star ratings, and customer questions and answers
- Cart, coupons and checkout with Cash on Delivery, Stripe or Razorpay
- Order history with a status tracker, PDF invoice download and return requests
- Wishlist, profile, password change, forgot and reset password
- Loyalty points and referral codes
- Policy pages (shipping, returns, cancellation, privacy, terms, cookies), FAQ and contact form
- SEO: JSON-LD structured data and a server-generated `sitemap.xml`; optional Google Analytics and Meta Pixel
- A playful price-negotiation chat widget (rule-based, runs in the browser)

### Admin panel (`admin/`)
- Dashboard with store metrics
- Products: add, edit, list, CSV import and export, Cloudinary image upload
- Orders with status updates and invoice download; customers with detail pages
- Inventory: stock levels, low-stock view and stock adjustments with history
- Reviews, product questions and return requests moderation
- Coupons, discounts, banners and collections
- Reports for sales, products, customers and inventory
- Store settings, and admin-user management restricted to the `SUPER_ADMIN` role

### API and platform (`server/`)
- Role-based access: `CUSTOMER`, `ADMIN`, `SUPER_ADMIN`
- JWT access tokens plus rotating, single-use refresh tokens stored in Redis (details below)
- Request validation with Zod on bodies and query strings
- Security middleware: Helmet, HPP, CORS allow-list, Redis-backed rate limiting on auth routes
- Payments: Stripe Checkout with webhook confirmation, Razorpay, and COD
- Transactional email with Nodemailer (password reset, order status, abandoned cart, answered questions, returns, loyalty and referral bonuses); emails are logged to the console when SMTP is not configured
- PDF invoices with PDFKit
- Hourly abandoned-cart reminder job
- Audit log of admin actions
- Structured logging with Winston and optional error tracking with Sentry
- Response caching helpers on Redis

## Architecture

```
                    ┌────────────┐
   browser ───────► │  gateway   │  nginx reverse proxy — single public origin
                    └─────┬──────┘
                 ┌────────┴────────┐
                 │                 │
          ┌──────▼─────┐    ┌──────▼──────┐
          │   client   │    │   server    │──────┐
          │ (storefront│    │  (Express   │      │
          │  static,   │    │  REST API)  │      │
          │  nginx)    │    └──────┬──────┘      │
          └────────────┘           │             │
                             ┌─────▼─────┐  ┌─────▼─────┐
   admin (own port) ───────► │   MySQL   │  │   Redis   │
   talks to server directly  │ (Prisma)  │  │ (sessions,│
                              └───────────┘  │  cache,   │
                                              │ rate-limit)│
                                              └───────────┘
```

- **`server/`** — layered backend: `routes → controllers → services → repositories`, one folder per domain module under `src/modules/`. See `server/prisma/schema.prisma` for the data model.
- **`client/`** — customer-facing storefront. In Docker it is reachable only through the `gateway` (same-origin API calls, no CORS needed).
- **`admin/`** — admin panel. Runs on its own port and talks to `server` directly (cross-origin, allowed via `ALLOWED_ORIGINS`).
- **`gateway/`** — nginx reverse proxy: `/api/*` and `/sitemap.xml` → `server`, everything else → `client`. The single public entry point in a Docker deployment.
- **`mysql-backup`** — a sidecar container that dumps the database daily, gzips it and keeps 14 days of backups in `./backups/mysql`.

### Auth model

Short-lived JWT **access tokens** (kept in memory in the frontend, never persisted to storage) plus long-lived, rotating **refresh tokens** stored server-side in Redis and delivered as an httpOnly cookie. A refresh token is single-use — every `/api/auth/refresh` call issues a new one and invalidates the old, so a leaked-but-unused token can be replayed at most once. Logging out, or an admin action, can revoke all of a user's sessions instantly by dropping their Redis keys — no waiting for a JWT to expire.

### Data model

Prisma models: `User`, `Product`, `Collection`, `CartItem`, `CartReminder`, `WishlistItem`, `Review`, `ProductQuestion`, `Order`, `OrderItem`, `ReturnRequest`, `Coupon`, `Banner`, `StockAdjustment`, `StoreSetting`, `PointsLedgerEntry` and `AuditLog`. Order statuses run `ORDER_PLACED → PACKING → SHIPPED → OUT_FOR_DELIVERY → DELIVERED` (or `CANCELLED`). Migrations live in `server/prisma/migrations/`.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Storefront and admin | React 18, Vite 6, React Router, Tailwind CSS 3, Axios, React Toastify |
| API | Node.js 20, Express, Zod, Multer |
| Database | MySQL 8 with Prisma ORM |
| Cache, sessions, rate limits | Redis 7 (ioredis, rate-limit-redis) |
| Auth | JWT (jsonwebtoken), bcryptjs, httpOnly refresh cookie |
| Payments | Stripe, Razorpay, Cash on Delivery |
| Media | Cloudinary |
| Email and documents | Nodemailer, PDFKit, PapaParse (CSV) |
| Security | Helmet, HPP, CORS, express-rate-limit |
| Observability | Winston, Sentry (optional) |
| Infrastructure | Docker, Docker Compose, nginx gateway |
| CI | GitHub Actions |

## Project Structure

```
.
├── client/              Storefront (React + Vite)
│   └── src/
│       ├── pages/       Home, Collection, Product, Cart, Checkout, Orders, Profile, policies…
│       ├── components/  UI building blocks (filters, quick view, order tracker, banners…)
│       ├── services/    API wrappers per domain (cart, order, product, loyalty…)
│       ├── context/     ShopContext (global store state)
│       └── lib/         API client, analytics, JSON-LD, recently viewed
├── admin/               Admin panel (React + Vite)
│   └── src/pages/       Dashboard, products, orders, customers, inventory/, reports/, settings…
├── server/              REST API (Express)
│   ├── src/
│   │   ├── modules/     21 domain modules (auth, product, cart, order, coupon, loyalty, report…)
│   │   ├── middlewares/ auth, validation, upload, rate limiting, error handling
│   │   ├── config/      env, database, Redis, mailer, Cloudinary, logger, Sentry
│   │   ├── jobs/        Scheduler and abandoned-cart job
│   │   └── utils/       tokens, cache, email templates, async handler
│   └── prisma/          Schema, migrations, seed and demo-product scripts
├── mobile/              Android and iOS app (Expo / React Native), see mobile/README.md
├── gateway/             nginx reverse proxy config
├── scripts/             mysql-backup.sh (used by the backup sidecar)
├── docker-compose.yml   Full stack: MySQL, Redis, API, client, admin, gateway, backups
└── .github/workflows/   CI pipeline
```

## Getting Started

### Prerequisites

- Docker and Docker Compose (recommended), or
- Node.js 20, a MySQL 8 database and a Redis instance for running without Docker
- Accounts for Cloudinary (images), and Stripe and/or Razorpay if you want online payments

### Environment variables

Copy the template and fill it in:

```bash
cp server/.env.example server/.env
```

**Server (`server/.env`)**

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV`, `PORT` | Yes | Runtime mode and API port (default `4000`) |
| `DATABASE_URL` | Yes | MySQL connection string, e.g. `mysql://user:password@localhost:3306/ecofashion` |
| `REDIS_URL` | Yes | e.g. `redis://localhost:6379` |
| `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY` | Yes | Cloudinary dashboard |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Yes | Long random strings; generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN_SECONDS` | Yes | Token lifetimes (defaults `15m` and `2592000`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Yes | Credentials for the seeded admin user |
| `STRIPE_API_KEY`, `STRIPE_PUBLIC_KEY` | For Stripe | Stripe dashboard → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | Optional | Stripe webhook endpoint config or `stripe listen`; adds a safety net if the customer closes the tab after paying |
| `RAZORPAY_API_KEY`, `RAZORPAY_API_SECRET` | For Razorpay | Razorpay dashboard → API keys |
| `ALLOWED_ORIGINS` | Yes | Comma-separated CORS allow-list |
| `CLIENT_URL` | Yes | Storefront base URL, used in email links |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Optional | Any SMTP provider; without them emails are logged to the console |
| `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Docker | Used by the MySQL and backup containers |
| `SENTRY_DSN` | Optional | Enables Sentry error tracking |

**Storefront and admin (Vite build-time variables)**

| Variable | App | Description |
|----------|-----|-------------|
| `VITE_BACKEND_URL` | client, admin | API base URL when not served behind the gateway |
| `VITE_RAZORPAY_API_KEY` | client | Razorpay public key for the checkout widget |
| `VITE_GA` | client | Optional Google Analytics ID |
| `VITE_META_PIXEL_ID` | client | Optional Meta Pixel ID |

### Run with Docker (recommended)

```bash
cp server/.env.example server/.env   # fill in real values
docker compose up -d --build
```

This starts MySQL, Redis, the API, both frontends, the gateway and the backup sidecar. On first boot the `server` container waits for MySQL, runs `prisma migrate deploy` and seeds the admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

| Service | URL |
|---------|-----|
| Storefront + API (via gateway) | http://localhost:8090 |
| Admin panel | http://localhost:5174 |
| API directly | http://localhost:4000 (health check at `/health`) |
| MySQL | localhost:3306 |
| Redis | localhost:6379 |

Building all four application images at once is memory-hungry; on a constrained machine build them one at a time:

```bash
docker compose build server && docker compose build client && docker compose build admin && docker compose build gateway
docker compose up -d
```

`docker-compose.override.yml` is a temporary file for a public demo over Cloudflare quick tunnels; delete it to fall back to the local-only configuration.

### Run locally without Docker

You still need MySQL and Redis; the easiest way is `docker compose up -d mysql redis` and pointing `DATABASE_URL` / `REDIS_URL` in `server/.env` at `localhost`.

```bash
# API
cd server && npm install && npx prisma migrate deploy && node prisma/seed.js && npm run dev

# Storefront (separate terminal)
cd client && npm install && npm run start

# Admin panel (separate terminal)
cd admin && npm install && npm run start
```

### Demo data

`npm run seed:demo-products` (from `server/`, with the API reachable at `API_URL`, default `http://localhost:4000`) logs in as the seeded admin and creates about 12 demo products through the real `/api/products/add` endpoint, uploading images from `client/src/assets/p_img*.png` to Cloudinary — the same path a real admin submission takes. Safe to re-run; it only adds products, never deletes.

## Available Scripts

**`server/`**

| Command | Description |
|---------|-------------|
| `npm start` | Start the API with Node |
| `npm run dev` | Start the API with nodemon |
| `npm run prisma:generate` | Generate the Prisma client (also runs on `postinstall`) |
| `npm run prisma:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run prisma:migrate:dev` | Create and apply a migration in development |
| `npm run prisma:seed` | Seed the admin user |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run seed:demo-products` | Create demo products through the API |
| `npm test` | Run Jest |

**`client/` and `admin/`**

| Command | Description |
|---------|-------------|
| `npm run start` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Continuous Integration

`.github/workflows/ci.yml` runs on every push and pull request to `main`:

- **server** — `npm ci`, `prisma generate`, Jest (`--passWithNoTests`; there are no test files yet)
- **client** and **admin** — `npm ci`, lint and production build

## Deployment

- **Docker** — `docker compose up -d --build` on any host gives the full stack behind the nginx gateway, with daily database backups.
- **Vercel** — `server/vercel.json`, `client/vercel.json` and `admin/vercel.json` are included for serverless deployment. The server's `postinstall` script runs `prisma generate`. You need a managed MySQL instance (PlanetScale, RDS, etc.) and a managed Redis instance (Upstash, etc.) reachable from Vercel; set `DATABASE_URL` / `REDIS_URL` in the Vercel project's environment variables. The in-process abandoned-cart scheduler is designed for a single always-on container, so it is best run on the Docker deployment.

## License

ISC (as declared in `server/package.json`).

---

Built by Sulthanul Arief — WebFarm Technovate (https://webfarmtech.com) · https://arief.pro
