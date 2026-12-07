import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Banknote, Info, Landmark } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Navigate } from 'react-router'
import { z } from 'zod'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { useCart, useOrders } from '@/hooks/useShop'
import { discountedPrice, formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { Order, PaymentMethod } from '@/types/cart'

const schema = z.object({
  fullName: z.string().trim().min(3, 'Enter the recipient name'),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, 'Enter a valid phone number'),
  address: z.string().trim().min(8, 'Enter the full street address'),
  city: z.string().trim().min(2, 'Enter a city'),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9\s-]{3,10}$/, 'Enter a valid postal code'),
  country: z.string().trim().min(2, 'Enter a country'),
  paymentMethod: z.enum(['cod', 'bank-transfer']),
})
type FormValues = z.infer<typeof schema>

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; description: string; icon: typeof Banknote }[] = [
  { value: 'cod', label: 'Cash on delivery', description: 'Pay when your order arrives.', icon: Banknote },
  { value: 'bank-transfer', label: 'Bank transfer (demo)', description: 'Instructions are shown after ordering.', icon: Landmark },
]

const newOrderId = () => `CRT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

export default function Checkout() {
  const user = useAuthStore((s) => s.user)!
  const cart = useCart()
  const { place } = useOrders()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: `${user.firstName} ${user.lastName}`,
      phone: user.phone ?? '',
      country: 'United States',
      paymentMethod: 'cod',
    },
  })
  const payment = useWatch({ control, name: 'paymentMethod' })
  // Set once the order is placed: the success page loads lazily, so this page can
  // still render for a moment with an empty cart and must not redirect to /cart.
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)

  if (placedOrderId) return <Navigate to={`/order-success/${placedOrderId}`} replace />
  if (cart.items.length === 0) return <Navigate to="/cart" replace />

  const onSubmit = async ({ paymentMethod, ...shipping }: FormValues) => {
    // Simulate a network round trip to an order API.
    await new Promise((r) => setTimeout(r, 900))
    const order: Order = {
      id: newOrderId(),
      userId: user.id,
      createdAt: new Date().toISOString(),
      items: cart.items,
      shipping,
      paymentMethod,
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-5 text-lg font-bold">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" autoComplete="name" {...register('fullName')} error={errors.fullName?.message} />
              <Field label="Phone" type="tel" autoComplete="tel" {...register('phone')} error={errors.phone?.message} />
              <Field className="sm:col-span-2" label="Street address" autoComplete="street-address" {...register('address')} error={errors.address?.message} />
              <Field label="City" autoComplete="address-level2" {...register('city')} error={errors.city?.message} />
              <Field label="Postal code" autoComplete="postal-code" {...register('postalCode')} error={errors.postalCode?.message} />
              <Field className="sm:col-span-2" label="Country" autoComplete="country-name" {...register('country')} error={errors.country?.message} />
            </div>
          </section>

          <fieldset className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <legend className="sr-only">Payment method</legend>
            <h2 className="mb-5 text-lg font-bold" aria-hidden>Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map(({ value, label, description, icon: Icon }) => (
                <label
                  key={value}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition has-focus-visible:ring-2 has-focus-visible:ring-brand-500',
                    payment === value ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700',
                  )}
                >
                  <input type="radio" value={value} className="sr-only" {...register('paymentMethod')} />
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
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              {isSubmitting ? 'Placing order…' : `Place order · ${formatCurrency(cart.total)}`}
            </Button>
          </CartSummary>
        </div>
      </form>
    </div>
  )
}
