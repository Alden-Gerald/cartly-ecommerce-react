import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCategories, getProduct, getProducts } from '@/api/products'
import type { ProductQuery } from '@/types/product'

export const useProducts = (query: ProductQuery, enabled = true) =>
  useQuery({
    queryKey: ['products', query],
    queryFn: () => getProducts(query),
    placeholderData: keepPreviousData,
    enabled,
  })

export const useProduct = (id: number) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id),
    enabled: Number.isFinite(id) && id > 0,
  })

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: Infinity,
  })
