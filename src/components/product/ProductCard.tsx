import { Heart, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { useCart, useWishlist } from '@/hooks/useShop'
import { titleCase } from '@/lib/format'
import { cn } from '@/lib/utils'
import { toCartProduct } from '@/store/shopStore'
import type { Product } from '@/types/product'
import { Badge, Price, Rating, Skeleton } from '../ui/misc'

export function ProductCard({ product }: { product: Product }) {
  const cart = useCart()
  const wishlist = useWishlist()
  const saved = wishlist.has(product.id)
  const outOfStock = product.stock === 0

  const addToCart = () => {
    cart.add(toCartProduct(product))
    toast.success('Added to cart', { description: product.title })
  }

  const toggleWishlist = () => {
    const added = wishlist.toggle(toCartProduct(product))
    toast(added ? 'Saved to wishlist' : 'Removed from wishlist', { description: product.title })
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="size-full object-contain p-4 transition duration-300 group-hover:scale-105"
        />
        {product.discountPercentage >= 10 && (
          <div className="absolute top-3 left-3">
            <Badge tone="rose">-{Math.round(product.discountPercentage)}%</Badge>
          </div>
        )}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 shadow-sm transition hover:scale-110 dark:bg-slate-900/90"
        >
          <Heart className={cn('size-4', saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-300')} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{product.brand ?? titleCase(product.category)}</p>
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold">
          <Link to={`/products/${product.id}`} className="after:absolute after:inset-0 hover:text-brand-600">
            {product.title}
          </Link>
        </h3>
        <Rating value={product.rating} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price price={product.price} discountPercentage={product.discountPercentage} />
          <button
            type="button"
            onClick={addToCart}
            disabled={outOfStock}
            aria-label={`Add ${product.title} to cart`}
            className="relative z-10 grid size-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-700"
          >
            <ShoppingCart className="size-4" />
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-6 w-1/3" />
      </div>
    </div>
  )
}

export function ProductGrid({
  products,
  loading,
  skeletons = 8,
  wide = false,
}: {
  products?: Product[]
  loading?: boolean
  skeletons?: number
  /** Full-width sections (no sidebar) can fit four columns from the lg breakpoint. */
  wide?: boolean
}) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3', wide ? 'lg:grid-cols-4' : 'xl:grid-cols-4')}>
      {loading
        ? Array.from({ length: skeletons }, (_, i) => <ProductCardSkeleton key={i} />)
        : products?.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}
