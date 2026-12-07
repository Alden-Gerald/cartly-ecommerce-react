# Cartly — React E-commerce Storefront

A modern, responsive e-commerce web app built with **React 19 + TypeScript**. Users create a profile (or sign in with a demo account), browse 190+ real products from the [DummyJSON](https://dummyjson.com/docs/products) API, filter and search the catalog, manage a cart and wishlist, and place simulated orders that show up in their order history.

> **Portfolio project.** Authentication, checkout and payments are simulated on the frontend. No real orders or payments are made.

## Features

- **Create profile & sign in** — form validation with Zod, protected routes, redirect back to the page you came from, one-click demo account.
- **Product catalog** — search, category filter, sort (price / rating / name) and pagination, all kept in the URL so results can be shared and survive a refresh.
- **Product detail** — image gallery, discount pricing, stock status, reviews and related products.
- **Cart** — quantity limits by stock, discount and free-shipping progress, undo on remove, “save for later”.
- **Checkout** — validated shipping form, payment method choice (demo), order confirmation page.
- **Wishlist** — save products and move them to the cart.
- **Profile** — edit profile, order history and shopping stats.
- **Per-user data** — cart, wishlist and orders are stored per account in `localStorage`.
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
