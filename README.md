# OneZeroFour — Digital Bakery Platform

Artisanal naturally leavened sourdough bakery and patisserie web platform for **OneZeroFour** (Pondicherry, India).

- **Instagram:** https://www.instagram.com/one.zero.four/ (`@one.zero.four`)
- **WhatsApp:** `+91 97905 75205` (https://wa.me/919790575205)

## Architecture

- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, Three.js (`Ganache3DVisual` in the Chocolate Atelier; clean full-bleed photography in the Hero), Lucide icons.
- **Backend API:** Node.js + Express (`server.ts`) with Zod validation, IP rate limiting, strict allowlisted CORS (`ALLOWED_ORIGINS`), and `/health` check.
- **Active Live Database & Auth:** Provisioned **Cloud Firestore** + **Firebase Authentication** (Google Sign-In) with strict RBAC rules in `firestore.rules`.
- **Supabase PostgreSQL Migration Ready:** Full 15-table relational migration with integer paise prices, foreign keys, indexes, duplicate-proof loyalty constraints, and Row Level Security in `supabase/schema.sql`.
- **Payments:** Intentionally not live yet — uses WhatsApp enquiry checkout and tracks `paymentStatus` separately (`pending_enquiry`, `unpaid`, `paid`, `refunded`).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your environment variables (never commit `.env`).
3. Start development server (Express API + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
4. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```

## Production Deployment

### 1. Frontend — Vercel
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- Configured in `vercel.json` with SPA routing that preserves static assets (`/assets/`, `/src/assets/`, logo, favicon).
- **Environment variables (Vercel dashboard):**
  - `VITE_API_BASE_URL` (your Render API URL)
  - `VITE_SUPABASE_URL` *(optional — only if switching to Supabase)*
  - `VITE_SUPABASE_ANON_KEY` *(optional — never put `SERVICE_ROLE_KEY` in `VITE_*`)*

### 2. Backend — Render
- Configured in `render.yaml` as a Node Web Service (`npm install && npm run build`, start `npm start`, health check `/health`).
- **Environment variables (Render dashboard):**
  - `NODE_ENV=production`
  - `ADMIN_EMAIL` (authorized owner email)
  - `ALLOWED_ORIGINS` (comma-separated Vercel production/preview URLs)
  - `SESSION_SECRET` (generated strong random secret)
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` *(optional — server-only)*

### 3. Database — Active Firestore / Optional Supabase
- **Active Firestore:** Sign into the site's **Admin Portal** with the configured admin Google account (`727724eucy106@skcet.ac.in`) and click **Sync Catalogue** to populate the 21 default bakery products (prices remain unset as `"Enquire for price"` until configured). Review `firestore.rules` before broad public launch.
- **Supabase PostgreSQL:** Run `supabase/schema.sql` in the Supabase SQL Editor to create all 15 tables, constraints, indexes, default 10 categories, and RLS policies.

## API Endpoints (`server.ts`)

- `GET /health`, `GET /api/health` — service status (no secrets)
- `GET /api/categories` — 10 bakery categories
- `GET /api/products`, `GET /api/products/:id` — public catalogue
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id`
- `POST /api/enquiries`, `GET /api/enquiries`, `PATCH /api/enquiries/:id`
- `POST /api/cake-enquiries` — custom cake builder submissions
- `GET /api/admin/dashboard`, `POST /api/admin/products`, `PATCH /api/admin/products/:id`, `DELETE /api/admin/products/:id`, `POST /api/admin/inventory`, `GET /api/admin/customers`, `GET /api/admin/analytics`

## GitHub Repository Connection

Before pushing, confirm no `.env`, service-role keys, or private files are staged:

```bash
git init
git branch -M main
git remote add origin https://github.com/sudharshanps/OneZeroFour.git
git status
git add .
git commit -m "Initial commit: OneZeroFour complete bakery platform"
git push -u origin main
```

## Features Included

- 10-category interactive catalogue with search, availability filter, featured toggle, price sorting, favourites, and sold-out protection.
- **Fresh From Our Oven** drops showcase controlled from Admin Dashboard.
- Persistent `localStorage` shopping cart with WhatsApp enquiry checkout and backend order saving.
- Interactive **Custom Cake Builder** with live summary, local reference photo preview, request labelling, and WhatsApp handoff.
- Optional customer account (Google Auth) with private order history, saved favourites, contact profile, and loyalty balance.
- Moderated **Reviews** section showing only owner-approved reviews.
- Protected **Admin Dashboard** (Overview, Products, Categories, Orders, Custom Cakes, Enquiries, Customers, Inventory + logs, Reviews, Promotions, Loyalty, Analytics, Settings).
