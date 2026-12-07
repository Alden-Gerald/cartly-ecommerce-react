import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, CartProduct, Order } from '@/types/cart'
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
  addToCart: (userKey: Key, product: CartProduct, quantity?: number) => void
  setQuantity: (userKey: Key, productId: number, quantity: number) => void
  removeFromCart: (userKey: Key, productId: number) => void
  clearCart: (userKey: Key) => void
  toggleWishlist: (userKey: Key, product: CartProduct) => boolean
  removeFromWishlist: (userKey: Key, productId: number) => void
  placeOrder: (userKey: Key, order: Order) => void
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

      placeOrder(userKey, order) {
        set((s) => ({
          orders: { ...s.orders, [userKey]: [order, ...(s.orders[userKey] ?? [])] },
          carts: { ...s.carts, [userKey]: [] },
        }))
      },
    }),
    { name: 'cartly-shop' },
  ),
)
