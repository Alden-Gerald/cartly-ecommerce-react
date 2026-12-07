# Cartly — React E-commerce Storefront

[![CI](https://github.com/Alden-Gerald/cartly-ecommerce-react/actions/workflows/ci.yml/badge.svg)](https://github.com/Alden-Gerald/cartly-ecommerce-react/actions/workflows/ci.yml)

A modern, responsive e-commerce web app built with **React 19 + TypeScript**. Visitors land straight on the store and can browse 190+ real products from the [DummyJSON](https://dummyjson.com/docs/products) API, search and filter the catalog, and fill a cart and wishlist without an account. Signing in (or creating a profile) is only required at checkout, where the app also makes sure a shipping address is saved. Orders are simulated and show up in the user's order history.

> **Portfolio project — run it locally to try it.** There is no hosted demo; see [Run it locally](#run-it-locally) (Windows, macOS or Linux, about two minutes). Authentication, checkout and payments are simulated on the frontend. No real orders or payments are made.

## Features

- **Guest-first shopping** — the store opens on the home page; browsing, cart and wishlist work without signing in.
- **Sign in at checkout** — checkout, profile and orders are protected routes. Signed-out visitors are sent to sign in or create a profile and then return to checkout; their cart and wishlist move into the account. One-click demo account included.
- **Address book** — checkout requires a saved shipping address: users without one add it right there, others pick from their saved addresses. Addresses (with a main address) can be managed from the profile.
- **Prices in rupiah (IDR)** — DummyJSON's USD prices are converted at a fixed demo rate (Rp16,000 per USD, rounded to Rp500).
- **Product catalog** — search, category filter, sort (price / rating / name) and pagination, all kept in the URL so results can be shared and survive a refresh.
- **Product detail** — image gallery, discount pricing, stock status, reviews and related products.
- **Cart** — quantity limits by stock, discount, free shipping from Rp750,000 with a progress bar, undo on remove, “save for later”.
- **Checkout** — address check, payment method choice (demo), order confirmation page.
- **Wishlist** — save products and move them to the cart.
- **Profile** — edit profile, address book, order history and shopping stats.
- **Per-user data** — cart, wishlist, addresses and orders are stored per account in `localStorage`.
- **UX details** — skeleton loaders, error states with retry, empty states, toasts, dark mode, fully responsive, keyboard and screen-reader friendly, route-level code splitting.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4, lucide-react icons |
| Routing | React Router (data router, lazy routes) |
| Server state | TanStack Query (caching, loading and error states) |
| Client state | Zustand with `persist` middleware |
| Forms | React Hook Form + Zod |
| Notifications | Sonner |
| Data | DummyJSON REST API |

## Run it locally

> [!IMPORTANT]
> **Cartly is meant to be tried by running it on your own computer.** There is no hosted demo: clone the repository and start it with one of the options below. It works the same on **Windows, macOS and Linux** (x64 and ARM). The only thing it needs from the internet is the public DummyJSON API for product data.

### Option A — Node.js (recommended)

Requirements: **Node.js 22.22 or newer** (Node 24 LTS recommended; an [`.nvmrc`](.nvmrc) is included) and npm 10+. Git is optional.

```bash
git clone https://github.com/Alden-Gerald/cartly-ecommerce-react.git
cd cartly-ecommerce-react
npm ci
npm run dev
```

Open **http://localhost:5173**. The same commands work in PowerShell, Command Prompt, Terminal and any Linux shell.

- Using nvm / fnm / Volta? Run `nvm use` (or `fnm use`) first to switch to the pinned version.
- To open it from your phone on the same Wi-Fi: `npm run dev -- --host`, then visit the "Network" address it prints.
- Port 5173 taken? `npm run dev -- --port 3000`.

### Option B — Docker (no Node.js needed)

```bash
docker build -t cartly .
docker run --rm -p 8080:80 cartly
```

Open **http://localhost:8080**. The image builds the app and serves it with nginx, including deep links such as `/products/1`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Serve the production build locally (http://localhost:4173) |
| `npm run lint` | Lint with oxlint |
| `npm run check` | Lint and build: the same checks CI runs |

### Try it out

1. The store opens on the home page — browse, search and add to cart without an account.
2. Click **Checkout**: you're asked to sign in. Use **“Use demo account”** or create a profile.
3. Add a shipping address when prompted (any Indonesian-format test address), then place the order.
4. See the order and manage addresses under **Profile**.

### Configuration

Copy [`.env.example`](.env.example) to `.env.local` to override settings:

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `https://dummyjson.com` | Base URL of the DummyJSON-compatible product/auth API |

## Runs everywhere, scales cleanly

- **Cross-platform by default** — the lockfile includes the native build binaries for Windows, macOS and Linux; `.gitattributes` keeps line endings consistent; scripts use no shell-specific syntax.
- **Verified on every push** — [GitHub Actions](.github/workflows/ci.yml) installs, lints and builds on Ubuntu, Windows and macOS with Node 22.22 (the minimum) and Node 24, and builds and smoke-tests the Docker image.
- **Version guardrails** — `engines` in `package.json` plus `engine-strict` in `.npmrc` stop installs on unsupported Node versions with a clear message.
- **Structured to grow** — API calls live in `src/api`, server state in TanStack Query hooks, client state in small Zustand stores, and UI in reusable components. A real backend can replace DummyJSON by changing `VITE_API_URL` and the functions in `src/api` without touching pages.
- **Fast to load** — each page is code-split, vendor libraries are split into cached chunks, and product data is cached in memory between pages.
- **Static output** — `npm run build` produces plain files that any static host or CDN can serve.

## Project structure

```
src/
  api/          DummyJSON requests (products, auth)
  hooks/        TanStack Query hooks and cart/wishlist/order hooks
  store/        Zustand stores (auth, shop, theme)
  components/   layout, UI primitives, product and cart components
  pages/        route pages (Login, Register, Home, Products, ProductDetail, Cart, Checkout, ...)
  types/        shared TypeScript types
  lib/          formatting and helpers
```

## Deployment (optional)

The app is a static SPA. `vercel.json` (Vercel), `public/_redirects` (Netlify) and `docker/nginx.conf` (Docker) send all routes to `index.html` so deep links work.

## Notes

- Profiles you create are saved only in your browser. Passwords are stored in plain text in `localStorage`, which is acceptable for a demo but never for a real application.
- DummyJSON's `POST /users/add` is called on sign-up to demonstrate the API integration; the API does not actually persist the user.
- Product data and images belong to DummyJSON.
