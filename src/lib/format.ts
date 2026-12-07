import type { ShippingAddress } from '@/types/cart'

const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

/** Formats a rupiah amount, e.g. 159800 → "Rp 159.800". */
export const formatCurrency = (value: number) => currency.format(value)

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

/** Price after discount, rounded to the nearest Rp100. */
export const discountedPrice = (price: number, discountPercentage: number) =>
  Math.round((price * (1 - discountPercentage / 100)) / 100) * 100

export const titleCase = (slug: string) =>
  slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

export const pluralize = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export const formatAddressLine = (a: ShippingAddress) => `${a.street}, ${a.city}, ${a.province} ${a.postalCode}`
