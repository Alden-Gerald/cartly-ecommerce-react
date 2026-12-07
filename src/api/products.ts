import type { Category, Product, ProductQuery, ProductsResponse, SortOption } from '@/types/product'
import { request } from './client'

const SORT_PARAMS: Record<SortOption, { sortBy?: string; order?: 'asc' | 'desc' }> = {
  featured: {},
  'price-asc': { sortBy: 'price', order: 'asc' },
  'price-desc': { sortBy: 'price', order: 'desc' },
  'rating-desc': { sortBy: 'rating', order: 'desc' },
  'title-asc': { sortBy: 'title', order: 'asc' },
}

export const PAGE_SIZE = 12

export async function getProducts({ q, category, sort = 'featured', page = 1, limit = PAGE_SIZE }: ProductQuery) {
  const params = new URLSearchParams({ limit: String(limit), skip: String((page - 1) * limit) })
  const { sortBy, order } = SORT_PARAMS[sort]
  if (sortBy && order) {
    params.set('sortBy', sortBy)
    params.set('order', order)
  }

  // DummyJSON has separate endpoints for search and category and cannot combine them.
  // For search + category, fetch every match (limit=0) and filter + paginate on the client.
  if (q && category) {
    params.set('q', q)
    params.set('limit', '0')
    params.delete('skip')
    const res = await request<ProductsResponse>(`/products/search?${params}`)
    const matches = res.products.filter((p) => p.category === category)
    const skip = (page - 1) * limit
    return { products: matches.slice(skip, skip + limit), total: matches.length, skip, limit }
  }
  if (q) {
    params.set('q', q)
    return request<ProductsResponse>(`/products/search?${params}`)
  }
  if (category) {
    return request<ProductsResponse>(`/products/category/${encodeURIComponent(category)}?${params}`)
  }
  return request<ProductsResponse>(`/products?${params}`)
}

export const getProduct = (id: number) => request<Product>(`/products/${id}`)

export const getCategories = () => request<Category[]>('/products/categories')
