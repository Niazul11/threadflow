# ThreadFlow

A web app for a garment factory to track buyer orders from the purchase order to shipment.

**Live demo:** https://threadflow-five.vercel.app
Sign in with `admin@threadflow.com` / `password123` (more demo accounts are listed on the login page).

![Dashboard](docs/dashboard.png)

## What it does

| Module | What you can do |
|---|---|
| **Dashboard** | See open orders, their value, production progress, orders shipping in the next 30 days, and late orders |
| **Buyers** | Add and edit the brands that place orders |
| **Orders** | Create a purchase order (buyer, style, quantity, unit price, ship date) and follow its progress |
| **Production** | Record daily output from a sewing line against an order; efficiency = produced / target |
| **Quality check** | Record a final inspection; a batch passes when 2.5% or fewer pieces are defective |
| **Shipment** | From the order page, ship pieces that have passed QC |

An order moves through these stages, worked out from its quantities:

`Pending → In production → Ready to ship → Partly shipped → Shipped`

An order is marked **Late** when its ship date has passed and it is not fully shipped.

**Usability and accessibility:** every page and order has its own link (the back button works), light and dark themes, three text sizes, a high-contrast mode and a reduce-motion option, all saved on the device. The app works with a keyboard alone: skip link, visible focus, and dialogs that keep focus inside and close with Esc.

![Order details](docs/order-details.png)

## Roles

| Role | Can do |
|---|---|
| Admin | Everything |
| Merchandiser | Manage buyers, create orders, record shipments |
| Production | Record production output and quality checks |

Every page is visible to every signed-in user; the server checks the role before any change is saved.

## Tech stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Backend:** Node.js, Express, REST API
- **Database:** PostgreSQL (with the `pg` library and plain SQL)
- **Auth:** passwords hashed with bcrypt, JSON Web Tokens for sessions
- **Hosting:** Vercel (the API runs as a serverless function)

## How it is organised

```
api/index.ts            Vercel entry point for /api requests
server/
  app.ts                Express app and route list
  auth.ts               Login, token check and role check
  db.ts                 PostgreSQL connection
  orders.ts             Order stage and late logic
  routes/               buyers, orders, production + quality, dashboard
  setup.ts              Creates tables and demo data
  dev.ts                Local development server
src/
  App.tsx               Login state and page switching
  api.ts                fetch helper that sends the token
  lib/router.ts         Links for each page (#/orders/123)
  lib/display.tsx       Theme, text size, contrast and motion settings
  pages/                One file per page
  components/           Sidebar layout and shared UI parts
```

A request flows like this: a page calls `api('/orders')` → Express checks the token in `auth.ts` → the route runs a SQL query → JSON goes back to the page.

## Run it locally

You need Node.js 20+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env        # then set DATABASE_URL and JWT_SECRET
npm run db:setup            # creates the tables and demo data
npm run dev                 # http://localhost:3000
```

## API

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/login` | anyone |
| GET | `/api/auth/me` | signed in |
| GET | `/api/dashboard` | signed in |
| GET / POST | `/api/buyers` | read: signed in, add: merchandiser |
| PUT | `/api/buyers/:id` | merchandiser |
| GET / POST | `/api/orders` | read: signed in, create: merchandiser |
| GET | `/api/orders/:id` | signed in |
| POST | `/api/orders/:id/ship` | merchandiser |
| GET | `/api/production/lines` | signed in |
| GET / POST | `/api/production/output` | read: signed in, add: production |
| GET / POST | `/api/production/quality` | read: signed in, add: production |

All demo companies, people and orders are made up.
