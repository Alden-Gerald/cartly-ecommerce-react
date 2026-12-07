import { ArrowRight, Heart, Lock, ShoppingCart, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { CartSummary } from '@/components/cart/CartSummary'
import { buttonClass } from '@/components/ui/buttonClass'
import { EmptyState, QuantityStepper } from '@/components/ui/misc'
import { useCart, useIsSignedIn, useWishlist } from '@/hooks/useShop'
import { discountedPrice, formatCurrency, pluralize, titleCase } from '@/lib/format'

export default function Cart() {
  const cart = useCart()
  const wishlist = useWishlist()
  const signedIn = useIsSignedIn()

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="size-6" />}
        title="Your cart is empty"
        description="Looks like you haven't added anything yet. Start exploring our products."
        action={
          <Link to="/products" className={buttonClass()}>
            Start shopping <ArrowRight className="size-4" />
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">
        Shopping cart <span className="text-lg font-medium text-slate-500">({pluralize(cart.count, 'item')})</span>
      </h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {cart.items.map(({ product, quantity }) => {
            const unit = discountedPrice(product.price, product.discountPercentage)
            return (
              <li key={product.id} className="flex gap-4 p-4 sm:p-5">
                <Link to={`/products/${product.id}`} className="size-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-28 dark:bg-slate-800">
                  <img src={product.thumbnail} alt={product.title} className="size-full object-contain p-2" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">{product.brand ?? titleCase(product.category)}</p>
                      <Link to={`/products/${product.id}`} className="line-clamp-2 font-semibold hover:text-brand-600">
                        {product.title}
                      </Link>
                      <p className="mt-1 text-sm text-slate-500 tabular-nums">{formatCurrency(unit)} each</p>
                    </div>
                    <p className="font-bold tabular-nums">{formatCurrency(unit * quantity)}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                    <QuantityStepper size="sm" value={quantity} max={product.stock} onChange={(v) => cart.setQuantity(product.id, v)} />
                    <div className="flex gap-1">
                      {!wishlist.has(product.id) && (
                        <button
                          type="button"
                          onClick={() => {
                            wishlist.toggle(product)
                            cart.remove(product.id)
                            toast('Moved to wishlist', { description: product.title })
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          <Heart className="size-3.5" /> Save for later
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          cart.remove(product.id)
                          toast('Removed from cart', {
                            description: product.title,
                            action: { label: 'Undo', onClick: () => cart.add(product, quantity) },
                          })
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="size-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="lg:sticky lg:top-24">
          <CartSummary totals={cart}>
            {!signedIn && (
              <p className="mb-3 flex gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">
                <Lock className="mt-0.5 size-3.5 shrink-0" />
                You'll be asked to sign in or create a profile at checkout. Your cart will be kept.
              </p>
            )}
            {/* Signed-out visitors are sent to /login by the protected checkout route and come back here after. */}
            <Link to="/checkout" className={buttonClass('primary', 'lg', 'w-full')}>
              Checkout <ArrowRight className="size-4" />
            </Link>
            <Link to="/products" className="mt-3 block text-center text-sm font-medium text-brand-600 hover:underline">
              Continue shopping
            </Link>
          </CartSummary>
        </div>
      </div>
    </div>
  )
}
