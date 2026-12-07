import type { Product } from './product'
import type { User } from './user'

/** Snapshot of the product fields the cart needs, so the cart works without refetching. */
export type CartProduct = Pick<
  Product,
  'id' | 'title' | 'price' | 'discountPercentage' | 'thumbnail' | 'stock' | 'category' | 'brand'
>

export interface CartItem {
  product: CartProduct
  quantity: number
}

/** Address as copied onto an order. */
export interface ShippingAddress {
  /** e.g. "Home", "Office". */
  label: string
  recipient: string
  phone: string
  street: string
  city: string
  province: string
  postalCode: string
  note?: string
}

/** Address saved in the user's address book. */
export interface Address extends ShippingAddress {
  id: string
}

export type PaymentMethod = 'cod' | 'bank-transfer'

export interface Order {
  id: string
  userId: User['id']
  createdAt: string
  items: CartItem[]
  shipping: ShippingAddress
  paymentMethod: PaymentMethod
  subtotal: number
  discount: number
  shippingCost: number
  total: number
}
