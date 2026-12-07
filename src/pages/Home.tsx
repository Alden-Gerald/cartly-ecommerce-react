import { ArrowRight, BadgePercent, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router'
import { ProductGrid } from '@/components/product/ProductCard'
import { buttonClass } from '@/components/ui/buttonClass'
import { ErrorState, Skeleton } from '@/components/ui/misc'
import { useCategories, useProducts } from '@/hooks/useProducts'
import { formatCurrency } from '@/lib/format'
import { SHIPPING_FREE_THRESHOLD } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

const FEATURED_CATEGORIES = [
  { slug: 'smartphones', emoji: '📱' },
  { slug: 'laptops', emoji: '💻' },
  { slug: 'beauty', emoji: '💄' },
  { slug: 'fragrances', emoji: '🌸' },
  { slug: 'furniture', emoji: '🛋️' },
  { slug: 'groceries', emoji: '🛒' },
  { slug: 'mens-watches', emoji: '⌚' },
  { slug: 'womens-bags', emoji: '👜' },
]

function SectionHeader({ title, to, linkLabel = 'View all' }: { title: string; to: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      <Link to={to} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
        {linkLabel} <ArrowRight className="size-4" />
      </Link>
    </div>
  )
}

export default function Home() {
  const firstName = useAuthStore((s) => s.user?.firstName)
  const categories = useCategories()
  const topRated = useProducts({ sort: 'rating-desc', limit: 8 })
  // DummyJSON cannot sort by discount, so fetch a wider set and pick the biggest discounts.
  const deals = useProducts({ limit: 60 })
  const bestDeals = deals.data?.products
    .slice()
    .sort((a, b) => b.discountPercentage - a.discountPercentage)
    .slice(0, 4)

  const categoryName = (slug: string) => categories.data?.find((c) => c.slug === slug)?.name ?? slug

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-brand-600 to-fuchsia-600 px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="relative max-w-xl">
          <p className="text-sm font-semibold text-brand-100">Hi {firstName ?? 'there'} 👋</p>
          <h1 className="mt-2 text-3xl leading-tight font-extrabold sm:text-5xl">Big savings on everything you love.</h1>
          <p className="mt-4 text-brand-100 sm:text-lg">
            Discover top brands in tech, beauty, fashion and home — with free shipping on orders over {formatCurrency(SHIPPING_FREE_THRESHOLD)}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/products" className={buttonClass('secondary', 'lg', 'bg-white! text-slate-900! hover:bg-slate-100!')}>
              Shop now <ArrowRight className="size-4" />
            </Link>
            <Link to="/products?sort=price-asc" className={buttonClass('ghost', 'lg', 'text-white! ring-1 ring-white/40 hover:bg-white/10!')}>
              Lowest prices
            </Link>
          </div>
        </div>
        <div aria-hidden className="absolute -right-20 -bottom-24 size-80 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden className="absolute top-10 right-24 hidden size-40 rounded-full bg-fuchsia-300/30 blur-2xl md:block" />
      </section>

      {/* Perks */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Truck, title: 'Free shipping', text: `On orders over ${formatCurrency(SHIPPING_FREE_THRESHOLD)}` },
          { icon: BadgePercent, title: 'Daily deals', text: 'Up to 20% off' },
          { icon: RotateCcw, title: 'Easy returns', text: '30-day return policy' },
          { icon: ShieldCheck, title: 'Secure checkout', text: 'Your data stays safe' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-100">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section>
        <SectionHeader title="Shop by category" to="/products" linkLabel="All categories" />
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {FEATURED_CATEGORIES.map((c) =>
            categories.isLoading ? (
              <Skeleton key={c.slug} className="h-24 rounded-2xl" />
            ) : (
              <Link
                key={c.slug}
                to={`/products?category=${c.slug}`}
                className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white px-2 py-4 text-center transition hover:border-brand-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="text-3xl" aria-hidden>
                  {c.emoji}
                </span>
                <span className="text-xs leading-tight font-medium">{categoryName(c.slug)}</span>
              </Link>
            ),
          )}
        </div>
      </section>

      {/* Deals */}
      <section>
        <SectionHeader title="🔥 Best deals today" to="/products" />
        {deals.isError ? (
          <ErrorState onRetry={() => deals.refetch()} />
        ) : (
          <ProductGrid wide products={bestDeals} loading={deals.isLoading} skeletons={4} />
        )}
      </section>

      {/* Top rated */}
      <section>
        <SectionHeader title="⭐ Top rated" to="/products?sort=rating-desc" />
        {topRated.isError ? (
          <ErrorState onRetry={() => topRated.refetch()} />
        ) : (
          <ProductGrid wide products={topRated.data?.products} loading={topRated.isLoading} />
        )}
      </section>
    </div>
  )
}
