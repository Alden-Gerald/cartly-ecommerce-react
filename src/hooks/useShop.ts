import { useMemo } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useShopStore } from '@/store/shopStore'
import { discountedPrice } from '@/lib/format'
import { shippingCostFor } from '@/lib/utils'
import type { Address, CartItem, CartProduct, Order } from '@/types/cart'
import type { User } from '@/types/user'

const EMPTY_CART: CartItem[] = []
const EMPTY_WISHLIST: CartProduct[] = []
const EMPTY_ORDERS: Order[] = []
const EMPTY_ADDRESSES: Address[] = []

/** Storage key for a user's cart, wishlist, addresses and orders. Signed-out visitors share one key. */
export const userKeyOf = (user: Pick<User, 'source' | 'username'> | null) =>
  user ? `${user.source}:${user.username}` : GUEST_KEY

export const GUEST_KEY = 'guest'

export const useUserKey = () => useAuthStore((s) => userKeyOf(s.user))
export const useIsSignedIn = () => useAuthStore((s) => s.user !== null)

/** After a visitor signs in or creates a profile, keep what they put in their cart and wishlist. */
export const mergeGuestDataInto = (user: User) => useShopStore.getState().mergeInto(GUEST_KEY, userKeyOf(user))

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

export function useAddresses() {
  const key = useUserKey()
  const addresses = useShopStore((s) => s.addresses[key] ?? EMPTY_ADDRESSES)
  const primaryId = useShopStore((s) => s.primaryAddress[key])
  const store = useShopStore.getState()
  // Main address first, the rest in the order they were added.
  const sorted = [...addresses].sort((a, b) => Number(b.id === primaryId) - Number(a.id === primaryId))
  return {
    addresses: sorted,
    primaryId,
    primary: addresses.find((a) => a.id === primaryId) ?? addresses[0],
    save: (address: Omit<Address, 'id'> & { id?: string }, makePrimary?: boolean) => store.saveAddress(key, address, makePrimary),
    remove: (id: string) => store.removeAddress(key, id),
    setPrimary: (id: string) => store.setPrimaryAddress(key, id),
  }
}
