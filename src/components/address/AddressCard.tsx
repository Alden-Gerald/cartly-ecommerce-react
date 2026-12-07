import type { ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/misc'
import { formatAddressLine } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ShippingAddress } from '@/types/cart'

export function AddressCard({
  address,
  primary,
  selected,
  actions,
  className,
}: {
  address: ShippingAddress
  primary?: boolean
  selected?: boolean
  actions?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-xl border-2 p-4 transition',
        selected ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-200 dark:border-slate-700',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <MapPin className="size-4 text-brand-600" aria-hidden />
        <span className="text-sm font-semibold">{address.label}</span>
        {primary && <Badge>Main</Badge>}
      </div>
      <p className="mt-2 text-sm font-semibold">
        {address.recipient} <span className="font-normal text-slate-500">· {address.phone}</span>
      </p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{formatAddressLine(address)}</p>
      {address.note && <p className="mt-1 text-xs text-slate-500">Note: {address.note}</p>}
      {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
