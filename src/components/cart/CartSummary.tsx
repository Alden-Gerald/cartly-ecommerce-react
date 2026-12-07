import type { ReactNode } from 'react'
import { formatCurrency } from '@/lib/format'
import { SHIPPING_FREE_THRESHOLD } from '@/lib/utils'

interface Totals {
  subtotal: number
  discount: number
  afterDiscount: number
  shippingCost: number
  total: number
}

export function CartSummary({ totals, children }: { totals: Totals; children?: ReactNode }) {
  const remaining = SHIPPING_FREE_THRESHOLD - totals.afterDiscount
  const row = 'flex justify-between text-sm'
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="mt-5 space-y-3">
        <div className={row}>
          <dt className="text-slate-500">Subtotal</dt>
          <dd className="tabular-nums">{formatCurrency(totals.subtotal)}</dd>
        </div>
        <div className={row}>
          <dt className="text-slate-500">Discount</dt>
          <dd className="text-emerald-600 tabular-nums">−{formatCurrency(totals.discount)}</dd>
        </div>
        <div className={row}>
          <dt className="text-slate-500">Shipping</dt>
          <dd className="tabular-nums">{totals.shippingCost === 0 ? 'Free' : formatCurrency(totals.shippingCost)}</dd>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-4 text-base font-bold dark:border-slate-800">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatCurrency(totals.total)}</dd>
        </div>
      </dl>
      {remaining > 0 && totals.afterDiscount > 0 && (
        <div className="mt-4">
          <p className="text-xs text-slate-500">
            Add <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(remaining)}</span> more for free shipping.
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full rounded-full bg-brand-600" style={{ width: `${(totals.afterDiscount / SHIPPING_FREE_THRESHOLD) * 100}%` }} />
          </div>
        </div>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
