import { CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { buttonClass } from '@/components/ui/buttonClass'
import { useOrders } from '@/hooks/useShop'
import { formatAddressLine, formatCurrency } from '@/lib/format'
import NotFound from './NotFound'

export default function OrderSuccess() {
  const { orderId } = useParams()
  const order = useOrders().orders.find((o) => o.id === orderId)
  if (!order) return <NotFound />

  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0)

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center sm:p-12 dark:border-slate-800 dark:bg-slate-900">
      <CheckCircle2 className="mx-auto size-16 text-emerald-500" />
      <h1 className="mt-4 text-2xl font-bold sm:text-3xl">Thank you for your order!</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Order <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{order.id}</span> has been placed.
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-5 text-left text-sm dark:bg-slate-800/50">
        <div>
          <dt className="text-slate-500">Items</dt>
          <dd className="font-semibold">{itemCount}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Total</dt>
          <dd className="font-semibold">{formatCurrency(order.total)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500">Ship to</dt>
          <dd className="font-semibold">
            {order.shipping.recipient} ({order.shipping.phone})
            <span className="block font-normal text-slate-600 dark:text-slate-400">{formatAddressLine(order.shipping)}</span>
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500">Payment</dt>
          <dd className="font-semibold">
            {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Bank transfer — use your order ID as the transfer reference (demo).'}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/profile#orders" className={buttonClass('outline', 'lg')}>
          View my orders
        </Link>
        <Link to="/products" className={buttonClass('primary', 'lg')}>
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
