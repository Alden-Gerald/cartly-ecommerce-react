# Cartly — React E-commerce Storefront

A modern, responsive e-commerce web app built with **React 19 + TypeScript**. Visitors land straight on the store and can browse 190+ real products from the [DummyJSON](https://dummyjson.com/docs/products) API, search and filter the catalog, and fill a cart and wishlist without an account. Signing in (or creating a profile) is only required at checkout, where the app also makes sure a shipping address is saved. Orders are simulated and show up in the user's order history.

> **Portfolio project.** Authentication, checkout and payments are simulated on the frontend. No real orders or payments are made.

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

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # type-check and production build to dist/
npm run preview  # serve the production build
npm run lint     # oxlint
```

**Demo account:** click **“Use demo account”** on the sign-in page (DummyJSON user `emilys`), or create your own profile.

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

## Deployment

The app is a static SPA. `vercel.json` (Vercel) and `public/_redirects` (Netlify) rewrite all routes to `index.html` so deep links work.

## Notes

- Profiles you create are saved only in your browser. Passwords are stored in plain text in `localStorage`, which is acceptable for a demo but never for a real application.
- DummyJSON's `POST /users/add` is called on sign-up to demonstrate the API integration; the API does not actually persist the user.
- Product data and images belong to DummyJSON.
