import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut, Package, Pencil } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/buttonClass'
import { Field } from '@/components/ui/Field'
import { Avatar, Badge } from '@/components/ui/misc'
import { useCart, useOrders, useWishlist } from '@/hooks/useShop'
import { formatCurrency, formatDate, pluralize } from '@/lib/format'
import { useAuthStore } from '@/store/authStore'

const schema = z.object({
  firstName: z.string().trim().min(2, 'At least 2 characters'),
  lastName: z.string().trim().min(1, 'Required'),
  email: z.email('Enter a valid email'),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, 'Enter a valid phone number').or(z.literal('')),
  image: z.url('Enter a valid image URL').or(z.literal('')),
})
type FormValues = z.infer<typeof schema>

function EditProfileForm({ onDone }: { onDone: () => void }) {
  const user = useAuthStore((s) => s.user)!
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone ?? '',
      image: user.image ?? '',
    },
  })

  const onSubmit = (v: FormValues) => {
    updateProfile({ ...v, phone: v.phone || undefined, image: v.image || undefined })
    toast.success('Profile updated')
    onDone()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="First name" {...register('firstName')} error={errors.firstName?.message} />
      <Field label="Last name" {...register('lastName')} error={errors.lastName?.message} />
      <Field label="Email" type="email" {...register('email')} error={errors.email?.message} />
      <Field label="Phone" type="tel" {...register('phone')} error={errors.phone?.message} />
      <Field className="sm:col-span-2" label="Avatar image URL (optional)" {...register('image')} error={errors.image?.message} />
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit">Save changes</Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default function Profile() {
  const user = useAuthStore((s) => s.user)!
  const logout = useAuthStore((s) => s.logout)
  const { orders } = useOrders()
  const cart = useCart()
  const wishlist = useWishlist()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [editing, setEditing] = useState(false)
  const fullName = `${user.firstName} ${user.lastName}`

  useEffect(() => {
    if (hash === '#orders') document.getElementById('orders')?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  const stats = [
    { label: 'Orders', value: orders.length },
    { label: 'In cart', value: cart.count },
    { label: 'Wishlist', value: wishlist.items.length },
    { label: 'Total spent', value: formatCurrency(orders.reduce((s, o) => s + o.total, 0)) },
  ]

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={fullName} src={user.image} className="size-20 text-2xl" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{fullName}</h1>
              <Badge tone={user.source === 'demo' ? 'slate' : 'brand'}>{user.source === 'demo' ? 'Demo account' : 'Member'}</Badge>
            </div>
            <p className="text-sm text-slate-500">@{user.username} · {user.email}</p>
            {user.phone && <p className="text-sm text-slate-500">{user.phone}</p>}
          </div>
          <div className="flex gap-2">
            {!editing && (
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil className="size-4" /> Edit profile
              </Button>
            )}
            <Button
              variant="ghost"
              className="text-rose-600"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <LogOut className="size-4" /> Sign out
            </Button>
          </div>
        </div>
        {editing && (
          <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
            <EditProfileForm onDone={() => setEditing(false)} />
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </section>

      <section id="orders" className="scroll-mt-24">
        <h2 className="mb-4 text-xl font-bold">Order history</h2>
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
            <Package className="mx-auto size-8 text-slate-400" />
            <p className="mt-3 text-sm text-slate-500">You haven't placed any orders yet.</p>
            <Link to="/products" className={buttonClass('primary', 'sm', 'mt-4')}>
              Start shopping
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map((o) => (
              <li key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-semibold">{o.id}</p>
                    <p className="text-xs text-slate-500">{formatDate(o.createdAt)} · {pluralize(o.items.reduce((n, i) => n + i.quantity, 0), 'item')}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone="emerald">Processing</Badge>
                    <span className="font-bold tabular-nums">{formatCurrency(o.total)}</span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 overflow-x-auto">
                  {o.items.map((i) => (
                    <Link key={i.product.id} to={`/products/${i.product.id}`} title={`${i.product.title} × ${i.quantity}`} className="relative shrink-0">
                      <img src={i.product.thumbnail} alt={i.product.title} className="size-14 rounded-lg bg-slate-100 object-contain p-1 dark:bg-slate-800" />
                      {i.quantity > 1 && (
                        <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                          {i.quantity}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
