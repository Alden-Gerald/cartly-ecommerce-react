import { useState } from 'react'
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { PAGE_SIZE } from '@/api/products'
import { ProductGrid } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { inputClass } from '@/components/ui/Field'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc'
import { useCategories, useProducts } from '@/hooks/useProducts'
import { cn } from '@/lib/utils'
import type { SortOption } from '@/types/product'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating-desc', label: 'Top rated' },
  { value: 'title-asc', label: 'Name: A to Z' },
]
const isSort = (v: string | null): v is SortOption => SORT_OPTIONS.some((o) => o.value === v)

export default function Products() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') ?? undefined
  const category = params.get('category') ?? undefined
  const sortParam = params.get('sort')
  const sort: SortOption = isSort(sortParam) ? sortParam : 'featured'
  const page = Math.max(1, Number(params.get('page')) || 1)

  const products = useProducts({ q, category, sort, page })
  const categories = useCategories()
  const total = products.data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const categoryName = categories.data?.find((c) => c.slug === category)?.name

  /** Update one or more query params; any filter change resets to page 1. */
  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  const goToPage = (p: number) => {
    update({ page: p > 1 ? String(p) : undefined })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const heading = q ? `Results for “${q}”` : (categoryName ?? 'All products')

  const categoryList = (
    <nav aria-label="Categories">
      <h2 className="mb-3 text-sm font-semibold">Categories</h2>
      {categories.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="h-7" />
          ))}
        </div>
      ) : (
        <ul className="space-y-0.5">
          {[{ slug: '', name: 'All products' }, ...(categories.data ?? [])].map((c) => {
            const active = (category ?? '') === c.slug
            return (
              <li key={c.slug || 'all'}>
                <button
                  type="button"
                  onClick={() => {
                    update({ category: c.slug || undefined })
                    setFiltersOpen(false)
                  }}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'w-full rounded-lg px-3 py-1.5 text-left text-sm transition',
                    active
                      ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-100'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
                  )}
                >
                  {c.name}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </nav>
  )

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{heading}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
            {products.isLoading ? 'Loading products…' : `${total} product${total === 1 ? '' : 's'} found`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="size-4" /> Categories
          </Button>
          <label className="sr-only" htmlFor="sort">
            Sort by
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'featured' ? undefined : e.target.value })}
            className={cn(inputClass, 'h-9 w-auto pr-8')}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(q || category) && (
        <div className="mb-6 flex flex-wrap gap-2">
          {q && (
            <button type="button" onClick={() => update({ q: undefined })} className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-medium dark:bg-slate-800">
              Search: {q} <X className="size-3.5" aria-label="Clear search" />
            </button>
          )}
          {category && (
            <button type="button" onClick={() => update({ category: undefined })} className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-medium dark:bg-slate-800">
              {categoryName ?? category} <X className="size-3.5" aria-label="Clear category" />
            </button>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-1">{categoryList}</div>
        </aside>

        <section aria-busy={products.isFetching} className={cn('transition-opacity', products.isPlaceholderData && 'opacity-60')}>
          {products.isError ? (
            <ErrorState message={products.error.message} onRetry={() => products.refetch()} />
          ) : !products.isLoading && products.data?.products.length === 0 ? (
            <EmptyState
              icon={<SearchX className="size-6" />}
              title="No products found"
              description="Try a different keyword or browse another category."
              action={<Button onClick={() => setParams({})}>Clear filters</Button>}
            />
          ) : (
            <ProductGrid products={products.data?.products} loading={products.isLoading} skeletons={PAGE_SIZE} />
          )}

          {pageCount > 1 && !products.isError && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <Button variant="outline" size="icon" onClick={() => goToPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
                <ChevronLeft className="size-4" />
              </Button>
              {Array.from({ length: pageCount }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1)
                .map((p, i, arr) => (
                  <span key={p} className="flex items-center gap-2">
                    {i > 0 && p - arr[i - 1] > 1 && <span className="text-slate-400">…</span>}
                    <Button
                      variant={p === page ? 'primary' : 'outline'}
                      size="icon"
                      onClick={() => goToPage(p)}
                      aria-current={p === page ? 'page' : undefined}
                    >
                      {p}
                    </Button>
                  </span>
                ))}
              <Button variant="outline" size="icon" onClick={() => goToPage(page + 1)} disabled={page >= pageCount} aria-label="Next page">
                <ChevronRight className="size-4" />
              </Button>
            </nav>
          )}
        </section>
      </div>

      {/* Mobile category drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Categories">
          <button type="button" className="absolute inset-0 bg-slate-950/50" onClick={() => setFiltersOpen(false)} aria-label="Close" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="mb-4 flex justify-end">
              <Button variant="ghost" size="icon" onClick={() => setFiltersOpen(false)} aria-label="Close categories">
                <X className="size-5" />
              </Button>
            </div>
            {categoryList}
          </div>
        </div>
      )}
    </div>
  )
}
