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

export interface ShippingAddress {
  fullName: string
  phone: string
  address: string
  city: string
  postalCode: string
  country: string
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
