import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight" aria-label="Cartly home">
      <span
        className={cn(
          'grid size-9 place-items-center rounded-xl',
          inverted ? 'bg-white text-brand-600' : 'bg-brand-600 text-white',
        )}
      >
        <ShoppingBag className="size-5" />
      </span>
      <span className={inverted ? 'text-white' : ''}>Cartly</span>
    </Link>
  )
}
