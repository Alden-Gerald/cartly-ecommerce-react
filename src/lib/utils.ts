import clsx, { type ClassValue } from 'clsx'

export const cn = (...inputs: ClassValue[]) => clsx(inputs)

export const SHIPPING_FREE_THRESHOLD = 50
export const SHIPPING_FLAT_RATE = 4.99

export const shippingCostFor = (subtotalAfterDiscount: number) =>
  subtotalAfterDiscount === 0 || subtotalAfterDiscount >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FLAT_RATE
