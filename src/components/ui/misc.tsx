import type { ReactNode } from 'react'
import { AlertTriangle, Star } from 'lucide-react'
import { discountedPrice, formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from './Button'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800', className)} />
}

export function Rating({ value, showValue = true, className }: { value: number; showValue?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      <div className="flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(
              'size-3.5',
              value >= i - 0.25 ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700',
            )}
          />
        ))}
      </div>
      {showValue && <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{value.toFixed(1)}</span>}
    </div>
  )
}

export function Price({
  price,
  discountPercentage,
  size = 'md',
}: {
  price: number
  discountPercentage: number
  size?: 'md' | 'lg'
}) {
  const final = discountedPrice(price, discountPercentage)
  const hasDiscount = discountPercentage >= 1
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn('font-bold tabular-nums', size === 'lg' ? 'text-3xl' : 'text-lg')}>{formatCurrency(final)}</span>
      {hasDiscount && (
        <span className={cn('text-slate-400 line-through tabular-nums', size === 'lg' ? 'text-base' : 'text-xs')}>
          {formatCurrency(price)}
        </span>
      )}
    </div>
  )
}

export function Badge({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'rose' | 'emerald' | 'slate' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100',
    rose: 'bg-rose-500 text-white',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  }
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone])}>{children}</span>
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-100">
        {icon}
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={<AlertTriangle className="size-6" />}
      title="Something went wrong"
      description={message ?? 'We could not load this content. Check your connection and try again.'}
      action={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  )
}

export function Avatar({ name, src, className }: { name: string; src?: string; className?: string }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
  if (src) return <img src={src} alt={name} className={cn('rounded-full bg-slate-200 object-cover', className)} />
  return (
    <span
      aria-label={name}
      className={cn(
        'grid place-items-center rounded-full bg-linear-to-br from-brand-500 to-fuchsia-500 font-semibold text-white',
        className,
      )}
    >
      {initials}
    </span>
  )
}

export function QuantityStepper({
  value,
  max,
  onChange,
  size = 'md',
}: {
  value: number
  max: number
  onChange: (v: number) => void
  size?: 'sm' | 'md'
}) {
  const btn = cn(
    'grid place-items-center font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800',
    size === 'sm' ? 'size-8' : 'size-11',
  )
  return (
    <div className="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700">
      <button type="button" className={cn(btn, 'rounded-l-xl')} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        −
      </button>
      <span className={cn('min-w-8 text-center text-sm font-semibold tabular-nums', size === 'md' && 'min-w-10')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={cn(btn, 'rounded-r-xl')} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        +
      </button>
    </div>
  )
}
