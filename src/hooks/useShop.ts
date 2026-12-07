import { useMemo } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useShopStore } from '@/store/shopStore'
import { discountedPrice } from '@/lib/format'
import { shippingCostFor } from '@/lib/utils'
import type { CartItem, CartProduct, Order } from '@/types/cart'

const EMPTY_CART: CartItem[] = []
const EMPTY_WISHLIST: CartProduct[] = []
const EMPTY_ORDERS: Order[] = []

/** Storage key for the signed-in user's data. */
export const useUserKey = () => useAuthStore((s) => (s.user ? `${s.user.source}:${s.user.username}` : 'guest'))

export function useCart() {
  const key = useUserKey()
  const items = useShopStore((s) => s.carts[key] ?? EMPTY_CART)
  const store = useShopStore.getState()

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
    const afterDiscount = items.reduce(
      (sum, i) => sum + discountedPrice(i.product.price, i.product.discountPercentage) * i.quantity,
      0,
    )
    const discount = subtotal - afterDiscount
    const shippingCost = shippingCostFor(afterDiscount)
    const count = items.reduce((n, i) => n + i.quantity, 0)
    return { subtotal, discount, afterDiscount, shippingCost, total: afterDiscount + shippingCost, count }
  }, [items])

  return {
    items,
    ...totals,
    add: (product: CartProduct, quantity?: number) => store.addToCart(key, product, quantity),
    setQuantity: (id: number, quantity: number) => store.setQuantity(key, id, quantity),
    remove: (id: number) => store.removeFromCart(key, id),
    clear: () => store.clearCart(key),
  }
}

export function useWishlist() {
  const key = useUserKey()
  const items = useShopStore((s) => s.wishlists[key] ?? EMPTY_WISHLIST)
  const store = useShopStore.getState()
  return {
    items,
    has: (id: number) => items.some((p) => p.id === id),
    toggle: (product: CartProduct) => store.toggleWishlist(key, product),
    remove: (id: number) => store.removeFromWishlist(key, id),
  }
}

export function useOrders() {
  const key = useUserKey()
  const orders = useShopStore((s) => s.orders[key] ?? EMPTY_ORDERS)
  return { orders, place: (order: Order) => useShopStore.getState().placeOrder(key, order) }
}
