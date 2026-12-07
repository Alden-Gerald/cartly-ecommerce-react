import { useState } from 'react'
import { Banknote, Info, Landmark, MapPinPlus, Plus } from 'lucide-react'
import { Navigate } from 'react-router'
import { toast } from 'sonner'
import { AddressCard } from '@/components/address/AddressCard'
import { AddressForm } from '@/components/address/AddressForm'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/ui/Button'
import { useAddresses, useCart, useOrders } from '@/hooks/useShop'
import { discountedPrice, formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { Address, Order, PaymentMethod } from '@/types/cart'

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; description: string; icon: typeof Banknote }[] = [
  { value: 'cod', label: 'Cash on delivery', description: 'Pay when your order arrives.', icon: Banknote },
  { value: 'bank-transfer', label: 'Bank transfer (demo)', description: 'Instructions are shown after ordering.', icon: Landmark },
]

const newOrderId = () => `CRT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

const sectionClass = 'rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900'

type AddressMode = 'view' | 'choose' | 'add'

function AddressSection({ selected, onSelect }: { selected?: Address; onSelect: (id: string) => void }) {
  const book = useAddresses()
  const user = useAuthStore((s) => s.user)!
  const [mode, setMode] = useState<AddressMode>('view')

  const saveNew = (values: Omit<Address, 'id'>, makePrimary: boolean) => {
    const saved = book.save(values, makePrimary)
    onSelect(saved.id)
    setMode('view')
    toast.success('Address saved')
  }

  // No saved address yet: the user has to add one before they can order.
  if (book.addresses.length === 0) {
    return (
      <section className={sectionClass} aria-labelledby="address-heading">
        <h2 id="address-heading" className="text-lg font-bold">Shipping address</h2>
        <div role="status" className="mt-4 mb-6 flex gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
          <MapPinPlus className="mt-0.5 size-4 shrink-0" />
          You don't have a saved address yet. Add one to continue — it will be saved to your profile for next time.
        </div>
        <AddressForm
          hidePrimaryToggle
          initial={{ recipient: `${user.firstName} ${user.lastName}`.trim(), phone: user.phone }}
          submitLabel="Save and use this address"
          onSubmit={(values) => saveNew(values, true)}
        />
      </section>
    )
  }

  return (
    <section className={sectionClass} aria-labelledby="address-heading">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="address-heading" className="text-lg font-bold">Shipping address</h2>
        {mode === 'view' && (
          <Button variant="outline" size="sm" onClick={() => setMode('choose')}>
            Change
          </Button>
        )}
      </div>

      {mode === 'view' && selected && <AddressCard address={selected} primary={selected.id === book.primaryId} selected />}

      {mode === 'choose' && (
        <div className="space-y-3">
          <ul className="space-y-3" aria-label="Saved addresses">
            {book.addresses.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  className="w-full text-left"
                  aria-pressed={a.id === selected?.id}
                  onClick={() => {
                    onSelect(a.id)
                    setMode('view')
                  }}
                >
                  <AddressCard address={a} primary={a.id === book.primaryId} selected={a.id === selected?.id} className="hover:border-brand-500" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setMode('add')}>
              <Plus className="size-4" /> Add new address
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setMode('view')}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {mode === 'add' && <AddressForm onSubmit={saveNew} onCancel={() => setMode('choose')} />}
    </section>
  )
}

export default function Checkout() {
  const user = useAuthStore((s) => s.user)!
  const cart = useCart()
  const book = useAddresses()
  const { place } = useOrders()
  const [selectedId, setSelectedId] = useState<string>()
  const [payment, setPayment] = useState<PaymentMethod>('cod')
  const [placing, setPlacing] = useState(false)
  // Set once the order is placed: the success page loads lazily, so this page can
  // still render for a moment with an empty cart and must not redirect to /cart.
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)

  const selected = book.addresses.find((a) => a.id === selectedId) ?? book.primary

  if (placedOrderId) return <Navigate to={`/order-success/${placedOrderId}`} replace />
  if (cart.items.length === 0) return <Navigate to="/cart" replace />

  const placeOrder = async () => {
    if (!selected) return
    setPlacing(true)
    // Simulate a network round trip to an order API.
    await new Promise((r) => setTimeout(r, 900))
    const { id: _id, ...shipping } = selected
    const order: Order = {
      id: newOrderId(),
      userId: user.id,
      createdAt: new Date().toISOString(),
      items: cart.items,
      shipping,
      paymentMethod: payment,
      subtotal: cart.subtotal,
      discount: cart.discount,
      shippingCost: cart.shippingCost,
      total: cart.total,
    }
    setPlacedOrderId(order.id)
    place(order)
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Checkout</h1>
      <div className="mb-6 flex gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
        <Info className="mt-0.5 size-4 shrink-0" />
        This is a demo store. No payment is taken and nothing will be shipped.
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <AddressSection selected={selected} onSelect={setSelectedId} />

          <fieldset className={sectionClass}>
            <legend className="sr-only">Payment method</legend>
            <h2 className="mb-5 text-lg font-bold" aria-hidden>
              Payment method
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map(({ value, label, description, icon: Icon }) => (
                <label
                  key={value}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition has-focus-visible:ring-2 has-focus-visible:ring-brand-500',
                    payment === value ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700',
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                    className="sr-only"
                  />
                  <Icon className="size-5 shrink-0 text-brand-600" />
                  <span>
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block text-xs text-slate-500">{description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="lg:sticky lg:top-24">
          <CartSummary totals={cart}>
            <ul className="mb-6 max-h-60 space-y-3 overflow-y-auto">
              {cart.items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3 text-sm">
                  <img src={product.thumbnail} alt="" className="size-12 rounded-lg bg-slate-100 object-contain p-1 dark:bg-slate-800" />
                  <span className="line-clamp-2 flex-1">
                    {product.title} <span className="text-slate-500">× {quantity}</span>
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatCurrency(discountedPrice(product.price, product.discountPercentage) * quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <Button size="lg" className="w-full" loading={placing} disabled={!selected} onClick={placeOrder}>
              {placing ? 'Placing order…' : `Place order · ${formatCurrency(cart.total)}`}
            </Button>
            {!selected && <p className="mt-2 text-center text-xs text-slate-500">Add a shipping address to place your order.</p>}
          </CartSummary>
        </div>
      </div>
    </div>
  )
}
