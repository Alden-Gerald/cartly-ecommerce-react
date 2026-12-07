import clsx, { type ClassValue } from 'clsx'

export const cn = (...inputs: ClassValue[]) => clsx(inputs)

/** Orders at or above this amount (after discounts) ship free. */
export const SHIPPING_FREE_THRESHOLD = 750_000
export const SHIPPING_FLAT_RATE = 25_000

export const shippingCostFor = (subtotalAfterDiscount: number) =>
  subtotalAfterDiscount === 0 || subtotalAfterDiscount >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FLAT_RATE
