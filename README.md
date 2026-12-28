<div align="center">

# ThreadFlow

**Your order. Our word.**

Garment order tracking, from booking to shipment

A web app for a garment export factory. Merchandisers book buyer orders, the production team records daily sewing output and quality checks, and everyone can see each order's stage and which orders are running late.

[![Live demo](https://img.shields.io/badge/Live_demo-Open_app-1C7A4D?style=for-the-badge&logo=cloudflare&logoColor=white&labelColor=555555)](https://threadflow.niajulnaim.workers.dev)
[![Portfolio](https://img.shields.io/badge/Portfolio-Md._Niazul_Islam_Naim-17191C?style=for-the-badge&labelColor=555555)](https://niazulnaim.pages.dev)
[![CI](https://img.shields.io/github/actions/workflow/status/Niazul11/threadflow/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/Niazul11/threadflow/actions/workflows/ci.yml)

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-plain_SQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-hosting-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)

</div>

---

<p align="center">
  <img src="docs/dashboard.png" alt="Dashboard in light mode with the pieces on the floor and a chart of the pieces sewn per day" width="49%">
  <img src="docs/dashboard-dark.png" alt="Dashboard in dark mode" width="49%">
</p>
<p align="center">
  <img src="docs/order-details.png" alt="An order open in the side panel next to the order list" width="80%">
</p>

## Try it

Open the [live demo](https://threadflow.niajulnaim.workers.dev) and choose a role on the sign-in page. All three demo accounts use the password `password123`.

| Role | Email | Sees | Can do |
|---|---|---|---|
| Admin | `admin@threadflow.com` | Every page | Everything |
| Merchandiser | `merchandiser@threadflow.com` | Dashboard, Orders, Buyers | Add buyers, create orders, record shipments |
| Production | `supervisor@threadflow.com` | Dashboard, Orders, Production, Quality check | Record sewing output and quality checks |

Each role sees only the pages it works with. The server also refuses to send the data of the other pages, and checks the role again before any change is saved.

Try anything: the demo factory starts fresh every day, and its dates are counted from today (`server/demo.ts`).

## Features

| | |
|---|---|
| **Dashboard** | Pieces ordered, sewn, passed QC and shipped for all open orders, a chart of the last 14 working days against the target, the orders that need attention and the latest activity. |
| **Orders** | Create a purchase order (buyer, style, quantity, unit price, ship date). Filter by stage, search, sort by any column, and export the rows on screen as a CSV file for Excel. |
| **Side panel** | A click on an order opens it next to the list, so you keep your place. Ctrl+click opens the full page. |
| **Ship calendar** | See the ship dates of all orders on a month calendar. |
| **Order page** | All order details, progress lines for sewing, quality check and shipment, and the list of output and inspections. |
| **History** | Every order lists who created it, recorded output, checked or shipped pieces, and when. Each line is saved in the same transaction as the change itself. |
| **Ship-date forecast** | From the sewing pace so far, each order page says on which day the sewing will end, how many pieces a day are needed, and whether that is in time. |
| **Quick search** | Press Ctrl+K on any page to jump to an order or a page. |
| **Production** | Record a day's output from a sewing line. The table is grouped by day. Efficiency is produced pieces divided by the target. |
| **Quality check** | Record a final inspection. A batch passes when 2.5% or fewer of the checked pieces are defective. |
| **Shipment** | Ship pieces that have passed QC. The server never lets shipped pieces exceed passed pieces. |
| **Motion** | Pages fade into each other, panels slide in and totals count up. Plain CSS and the browser's own view transitions, no animation library. |
| **Settings** | Light, dark or device theme, three text sizes, high contrast and reduce motion. Saved on the device. |
| **Keyboard friendly** | Skip link, visible focus, dialogs that keep focus inside and close with Esc, and a link for every page and order. |

## How an order moves

The stage you see is worked out from the quantities every time, so it cannot get out of sync (`server/orders.ts`):

| Stage | When |
|---|---|
| Pending | Nothing sewn yet |
| In production | Some pieces sewn |
| Ready to ship | Passed QC ≥ ordered |
| Partly shipped | Some pieces shipped |
| Shipped | Shipped ≥ ordered |

An order is **Late** when its ship date has passed in Bangladesh time and it is not fully shipped.

It is **At risk** when it is not late yet but the sewing is too slow (`server/forecast.ts`):

- pace = pieces sewn ÷ days with output;
- sewing ends = today + pieces left ÷ pace;
- at risk if that day is after the ship date.

The forecast covers sewing only. It does not add time for the quality check and packing.

The server also checks the numbers before saving:

- sewing output cannot be more than the pieces still left to sew;
- a quality check cannot cover more pieces than are waiting for QC;
- a shipment cannot be more than the pieces that passed QC and are not yet shipped.

## Tech stack

| Layer | Used |
|---|---|
| Front end | React 19, TypeScript, Tailwind CSS 4, Vite |
| Back end | Node.js, Express 5 REST API |
| Database | PostgreSQL, `pg` driver with plain parameterised SQL |
| Auth | Passwords hashed with bcryptjs, sessions with JSON Web Tokens, a role check on every change and on the data of each page |
| Hosting | Vercel runs the API as a serverless function. A Cloudflare Worker serves the pages and passes `/api` to it |

## API

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/login` | anyone |
| GET | `/api/auth/me`, `/api/dashboard` | signed in |
| GET / POST | `/api/buyers` | merchandiser |
| PUT | `/api/buyers/:id` | merchandiser |
| GET / POST | `/api/orders` | read: signed in, create: merchandiser |
| GET | `/api/orders/:id` | signed in |
| POST | `/api/orders/:id/ship` | merchandiser |
| GET | `/api/production/lines` | production |
| GET / POST | `/api/production/output` | production |
| GET / POST | `/api/production/quality` | production |

## Project structure

```
.
├── api/index.ts            # Vercel entry point, runs the Express app
├── worker/                 # for the copy on Cloudflare: passes /api on to Vercel
├── server/
│   ├── app.ts              # routes and error handler
│   ├── auth.ts             # login, token check, role check
│   ├── db.ts               # PostgreSQL connection
│   ├── orders.ts           # stage and late logic
│   ├── forecast.ts         # will the sewing end before the ship date?
│   ├── demo.ts             # the demo factory, counted from today
│   ├── activity.ts         # the history: who did what, and when
│   ├── setup.ts            # creates tables and demo data
│   └── routes/             # buyers, orders, production + quality, dashboard
└── src/
    ├── App.tsx             # sign-in state and pages
    ├── api.ts              # fetch helper that sends the token
    ├── lib/                # router, pages of each role, display settings, toast messages
    ├── pages/              # Dashboard, Orders, Order page, Buyers, Production, Quality
    └── components/         # top bar, side panel, calendar and shared UI
```

A request flows like this: a page calls `api('/orders')`, Express checks the token in `auth.ts`, the route runs a SQL query, and JSON goes back to the page.

## Run locally

You need Node.js 20+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env        # set DATABASE_URL and JWT_SECRET
npm run db:setup            # creates the tables and demo data
npm run dev                 # http://localhost:3000
```

Your data is kept. Only the public demo is reset every day (`api/index.ts`).

## Tests

The tests need a local PostgreSQL database whose name contains `test`. They wipe it first, so they refuse any other database.

```bash
TEST_DATABASE_URL=postgres://postgres:password@localhost:5432/threadflow_test npm test
```

They start the real API and check login, the ship-date forecast, the limit on wrong passwords, what each role can read and change, quantity rules, the quality check limit, the order history, the daily totals and the daily reset of the demo. Two tests send several requests at the same moment to confirm that the row lock keeps every shipment and sewing entry correct. GitHub Actions runs them on every push.

## Known limits

- An entry cannot be edited or undone after it is saved.
- Accounts are created in the database. There is no page to add a user or reset a password.
- Prices are stored as floating point numbers. A system that sends invoices should use `NUMERIC`.
- The count of wrong passwords is kept in memory, so each server instance counts on its own.

## Author

**Md. Niazul Islam Naim**, Computer Science and Engineering, Daffodil International University
[Portfolio](https://niazulnaim.pages.dev) · [GitHub](https://github.com/Niazul11) · [LinkedIn](https://www.linkedin.com/in/niazulnaim)

## License

[MIT](LICENSE). All demo companies, people and orders are made up.
