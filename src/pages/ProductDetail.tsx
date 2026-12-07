import { useState } from 'react'
import { ChevronRight, Heart, PackageCheck, RotateCcw, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ProductGrid } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { Badge, ErrorState, Price, QuantityStepper, Rating, Skeleton } from '@/components/ui/misc'
import { useProduct, useProducts } from '@/hooks/useProducts'
import { useCart, useWishlist } from '@/hooks/useShop'
import { formatDate, titleCase } from '@/lib/format'
import { cn } from '@/lib/utils'
import { toCartProduct } from '@/store/shopStore'
import type { Product } from '@/types/product'
import NotFound from './NotFound'

function Gallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0)
  const images = product.images.length ? product.images : [product.thumbnail]
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <img src={images[active]} alt={product.title} className="size-full object-contain p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={i === active}
              className={cn(
                'size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition dark:bg-slate-900',
                i === active ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img src={src} alt="" loading="lazy" className="size-full object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <Skeleton className="aspect-square rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  )
}

export default function ProductDetail() {
  const id = Number(useParams().id)
  const { data: product, isLoading, isError, error, refetch } = useProduct(id)
  const related = useProducts({ category: product?.category, limit: 5 }, !!product)
  const cart = useCart()
  const wishlist = useWishlist()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)

  if (!Number.isFinite(id) || id <= 0) return <NotFound />
  if (isLoading) return <DetailSkeleton />
  if (isError) {
    if ((error as { status?: number }).status === 404) return <NotFound />
    return <ErrorState message={error.message} onRetry={() => refetch()} />
  }
  if (!product) return null

  const saved = wishlist.has(product.id)
  const inCart = cart.items.find((i) => i.product.id === product.id)?.quantity ?? 0
  const maxQty = Math.max(0, product.stock - inCart)
  const relatedProducts = related.data?.products.filter((p) => p.id !== product.id).slice(0, 4)

  const addToCart = (goToCart = false) => {
    cart.add(toCartProduct(product), qty)
    setQty(1)
    if (goToCart) navigate('/cart')
    else toast.success(`Added ${qty} × ${product.title} to cart`)
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="size-4" />
        <Link to={`/products?category=${product.category}`} className="hover:text-brand-600">
          {titleCase(product.category)}
        </Link>
        <ChevronRight className="size-4" />
        <span className="truncate text-slate-800 dark:text-slate-200">{product.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <Gallery product={product} />

        <div>
          <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">{product.brand ?? titleCase(product.category)}</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Rating value={product.rating} />
            <span className="text-sm text-slate-500">({product.reviews.length} reviews)</span>
            <Badge tone={product.stock > 10 ? 'emerald' : product.stock > 0 ? 'brand' : 'rose'}>
              {product.stock > 10 ? 'In stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of stock'}
            </Badge>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Price price={product.price} discountPercentage={product.discountPercentage} size="lg" />
            {product.discountPercentage >= 1 && <Badge tone="rose">Save {Math.round(product.discountPercentage)}%</Badge>}
          </div>

          <p className="mt-6 leading-relaxed text-slate-600 dark:text-slate-300">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <QuantityStepper value={Math.min(qty, Math.max(maxQty, 1))} max={maxQty} onChange={setQty} />
            <Button size="lg" className="flex-1" onClick={() => addToCart()} disabled={maxQty === 0}>
              <ShoppingCart className="size-4" /> {maxQty === 0 && inCart > 0 ? 'Max quantity in cart' : 'Add to cart'}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-12!"
              aria-pressed={saved}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={() => {
                const added = wishlist.toggle(toCartProduct(product))
                toast(added ? 'Saved to wishlist' : 'Removed from wishlist')
              }}
            >
              <Heart className={cn('size-5', saved && 'fill-rose-500 text-rose-500')} />
            </Button>
          </div>
          <Button variant="secondary" size="lg" className="mt-3 w-full" onClick={() => addToCart(true)} disabled={maxQty === 0}>
            Buy now
          </Button>
          {inCart > 0 && (
            <p className="mt-3 text-sm text-slate-500">
              You have {inCart} in your <Link to="/cart" className="font-semibold text-brand-600 hover:underline">cart</Link>.
            </p>
          )}

          <ul className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
            <li className="flex gap-2.5"><Truck className="size-5 shrink-0 text-brand-600" /> {product.shippingInformation}</li>
            <li className="flex gap-2.5"><RotateCcw className="size-5 shrink-0 text-brand-600" /> {product.returnPolicy}</li>
            <li className="flex gap-2.5"><ShieldCheck className="size-5 shrink-0 text-brand-600" /> {product.warrantyInformation}</li>
            <li className="flex gap-2.5"><PackageCheck className="size-5 shrink-0 text-brand-600" /> SKU {product.sku}</li>
          </ul>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="mb-5 text-xl font-bold sm:text-2xl">Customer reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="text-slate-500">No reviews yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {product.reviews.map((r, i) => (
              // The API can return duplicate reviews, so the index keeps keys unique.
              <figure key={i} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <Rating value={r.rating} showValue={false} />
                <blockquote className="mt-3 text-sm">“{r.comment}”</blockquote>
                <figcaption className="mt-4 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{r.reviewerName}</span> · {formatDate(r.date)}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {!!relatedProducts?.length && (
        <section className="mt-16">
          <h2 className="mb-5 text-xl font-bold sm:text-2xl">You may also like</h2>
          <ProductGrid wide products={relatedProducts} />
        </section>
      )}
    </div>
  )
}
