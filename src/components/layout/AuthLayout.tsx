import type { ReactNode } from 'react'
import { BadgePercent, ShieldCheck, Truck } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { SHIPPING_FREE_THRESHOLD } from '@/lib/utils'
import { Logo } from './Logo'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-700 via-brand-600 to-fuchsia-600 p-12 text-white lg:flex lg:flex-col">
        <Logo inverted />
        <div className="mt-auto max-w-md">
          <h2 className="text-4xl leading-tight font-bold">Everything you need, delivered to your door.</h2>
          <p className="mt-4 text-brand-100">
            Shop 190+ products across 20+ categories — beauty, tech, fashion, home and more.
          </p>
          <ul className="mt-10 space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Truck className="size-5" /> Free shipping on orders over {formatCurrency(SHIPPING_FREE_THRESHOLD)}
            </li>
            <li className="flex items-center gap-3">
              <BadgePercent className="size-5" /> Daily deals up to 20% off
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-5" /> 30-day hassle-free returns
            </li>
          </ul>
        </div>
        <div aria-hidden className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
      </aside>

      <main className="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
