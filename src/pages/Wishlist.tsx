import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/buttonClass'
import { EmptyState, Price } from '@/components/ui/misc'
import { useCart, useWishlist } from '@/hooks/useShop'
import { titleCase } from '@/lib/format'

export default function Wishlist() {
  const wishlist = useWishlist()
  const cart = useCart()

  if (wishlist.items.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="size-6" />}
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here for later."
        action={
          <Link to="/products" className={buttonClass()}>
            Browse products
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">
        Wishlist <span className="text-lg font-medium text-slate-500">({wishlist.items.length})</span>
      </h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wishlist.items.map((product) => (
          <li key={product.id} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <Link to={`/products/${product.id}`} className="size-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
              <img src={product.thumbnail} alt={product.title} className="size-full object-contain p-2" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-xs text-slate-500">{product.brand ?? titleCase(product.category)}</p>
              <Link to={`/products/${product.id}`} className="line-clamp-2 text-sm font-semibold hover:text-brand-600">
                {product.title}
              </Link>
              <div className="mt-1">
                <Price price={product.price} discountPercentage={product.discountPercentage} />
              </div>
              <div className="mt-auto flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={product.stock === 0}
                  onClick={() => {
                    cart.add(product)
                    wishlist.remove(product.id)
                    toast.success('Moved to cart', { description: product.title })
                  }}
                >
                  <ShoppingCart className="size-4" /> Move to cart
                </Button>
                <Button variant="outline" size="sm" aria-label={`Remove ${product.title} from wishlist`} onClick={() => wishlist.remove(product.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
