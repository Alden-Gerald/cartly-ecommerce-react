import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Address, CartItem, CartProduct, Order } from '@/types/cart'
import type { Product } from '@/types/product'

type Key = string

/**
 * Cart, wishlist and orders, stored per user so several profiles on one
 * device each keep their own data.
 */
interface ShopState {
  carts: Record<Key, CartItem[]>
  wishlists: Record<Key, CartProduct[]>
  orders: Record<Key, Order[]>
  addresses: Record<Key, Address[]>
  /** Id of each user's main address (used by default at checkout). */
  primaryAddress: Record<Key, string>
  addToCart: (userKey: Key, product: CartProduct, quantity?: number) => void
  setQuantity: (userKey: Key, productId: number, quantity: number) => void
  removeFromCart: (userKey: Key, productId: number) => void
  clearCart: (userKey: Key) => void
  toggleWishlist: (userKey: Key, product: CartProduct) => boolean
  removeFromWishlist: (userKey: Key, productId: number) => void
  placeOrder: (userKey: Key, order: Order) => void
  /** Moves a guest's cart and wishlist into an account after they sign in. */
  mergeInto: (fromKey: Key, toKey: Key) => void
  /** Adds a new address (no id) or updates an existing one. Returns the saved address. */
  saveAddress: (userKey: Key, address: Omit<Address, 'id'> & { id?: string }, makePrimary?: boolean) => Address
  removeAddress: (userKey: Key, id: string) => void
  setPrimaryAddress: (userKey: Key, id: string) => void
}

export const toCartProduct = (p: Product | CartProduct): CartProduct => ({
  id: p.id,
  title: p.title,
  price: p.price,
  discountPercentage: p.discountPercentage,
  thumbnail: p.thumbnail,
  stock: p.stock,
  category: p.category,
  brand: p.brand,
})

const clamp = (qty: number, stock: number) => Math.max(1, Math.min(qty, Math.max(stock, 1)))

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      carts: {},
      wishlists: {},
      orders: {},
      addresses: {},
      primaryAddress: {},

      addToCart(userKey, product, quantity = 1) {
        set((s) => {
          const cart = s.carts[userKey] ?? []
          const existing = cart.find((i) => i.product.id === product.id)
          const next = existing
            ? cart.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: clamp(i.quantity + quantity, product.stock) }
                  : i,
              )
            : [...cart, { product, quantity: clamp(quantity, product.stock) }]
          return { carts: { ...s.carts, [userKey]: next } }
        })
      },

      setQuantity(userKey, productId, quantity) {
        set((s) => ({
          carts: {
            ...s.carts,
            [userKey]: (s.carts[userKey] ?? []).map((i) =>
              i.product.id === productId ? { ...i, quantity: clamp(quantity, i.product.stock) } : i,
            ),
          },
        }))
      },

      removeFromCart(userKey, productId) {
        set((s) => ({
          carts: { ...s.carts, [userKey]: (s.carts[userKey] ?? []).filter((i) => i.product.id !== productId) },
        }))
      },

      clearCart: (userKey) => set((s) => ({ carts: { ...s.carts, [userKey]: [] } })),

      toggleWishlist(userKey, product) {
        const list = get().wishlists[userKey] ?? []
        const exists = list.some((p) => p.id === product.id)
        set((s) => ({
          wishlists: {
            ...s.wishlists,
            [userKey]: exists ? list.filter((p) => p.id !== product.id) : [product, ...list],
          },
        }))
        return !exists
      },

      removeFromWishlist(userKey, productId) {
        set((s) => ({
          wishlists: {
            ...s.wishlists,
            [userKey]: (s.wishlists[userKey] ?? []).filter((p) => p.id !== productId),
          },
        }))
      },

      mergeInto(fromKey, toKey) {
        if (fromKey === toKey) return
        set((s) => {
          const cart = [...(s.carts[toKey] ?? [])]
          for (const item of s.carts[fromKey] ?? []) {
            const i = cart.findIndex((c) => c.product.id === item.product.id)
            if (i === -1) cart.push(item)
            else cart[i] = { ...cart[i], quantity: clamp(cart[i].quantity + item.quantity, item.product.stock) }
          }
          const wishlist = [...(s.wishlists[toKey] ?? [])]
          for (const p of s.wishlists[fromKey] ?? []) if (!wishlist.some((w) => w.id === p.id)) wishlist.push(p)
          return {
            carts: { ...s.carts, [toKey]: cart, [fromKey]: [] },
            wishlists: { ...s.wishlists, [toKey]: wishlist, [fromKey]: [] },
          }
        })
      },

      saveAddress(userKey, input, makePrimary = false) {
        const address: Address = { ...input, id: input.id ?? crypto.randomUUID() }
        set((s) => {
          const list = s.addresses[userKey] ?? []
          const exists = list.some((a) => a.id === address.id)
          const next = exists ? list.map((a) => (a.id === address.id ? address : a)) : [...list, address]
          // The first address, or one explicitly marked, becomes the main address.
          const primary = makePrimary || !s.primaryAddress[userKey] ? address.id : s.primaryAddress[userKey]
          return {
            addresses: { ...s.addresses, [userKey]: next },
            primaryAddress: { ...s.primaryAddress, [userKey]: primary },
          }
        })
        return address
      },

      removeAddress(userKey, id) {
        set((s) => {
          const next = (s.addresses[userKey] ?? []).filter((a) => a.id !== id)
          const primary = s.primaryAddress[userKey] === id ? (next[0]?.id ?? '') : s.primaryAddress[userKey]
          return {
            addresses: { ...s.addresses, [userKey]: next },
            primaryAddress: { ...s.primaryAddress, [userKey]: primary },
          }
        })
      },

      setPrimaryAddress: (userKey, id) =>
        set((s) => ({ primaryAddress: { ...s.primaryAddress, [userKey]: id } })),

      placeOrder(userKey, order) {
        set((s) => ({
          orders: { ...s.orders, [userKey]: [order, ...(s.orders[userKey] ?? [])] },
          carts: { ...s.carts, [userKey]: [] },
        }))
      },
    }),
    {
      name: 'cartly-shop',
      version: 3,
      migrate: (persisted, version) => {
        // v2: prices switched from USD to IDR, so data saved in USD is dropped.
        if (version < 2) return { carts: {}, wishlists: {}, orders: {}, addresses: {}, primaryAddress: {} } as unknown as ShopState
        // v3: address book added; old orders used a different address shape.
        const s = persisted as Partial<ShopState>
        return { ...s, orders: {}, addresses: {}, primaryAddress: {} } as unknown as ShopState
      },
    },
  ),
)
