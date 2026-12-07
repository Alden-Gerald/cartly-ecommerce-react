import { Outlet, ScrollRestoration } from 'react-router'
import { formatCurrency } from '@/lib/format'
import { SHIPPING_FREE_THRESHOLD } from '@/lib/utils'
import { Logo } from './Logo'
import { Navbar } from './Navbar'

const YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            A portfolio e-commerce project built with React, TypeScript, Tailwind CSS, TanStack Query and Zustand.
            Product data from the DummyJSON test API.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li>Free shipping over {formatCurrency(SHIPPING_FREE_THRESHOLD)}</li>
            <li>30-day returns</li>
            <li>Secure checkout (demo)</li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">About</h3>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Demo store only. No real orders, payments or deliveries are made.
          </p>
        </div>
      </div>
      <p className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800">
        © {YEAR} Cartly. Built for portfolio purposes.
      </p>
    </footer>
  )
}

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
