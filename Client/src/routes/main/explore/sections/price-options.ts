import type { EventsFilters } from '@/features/events/types'

// Price is one radio group in the UI but maps to two different backend
// concepts: `type=free` vs a minPrice/maxPrice range. "value" here is just
// a local key; FilterSidebar translates it before calling onPriceChange.
export const PRICE_OPTIONS = [
  { label: 'Any price', value: 'any' },
  { label: 'Free', value: 'free' },
  { label: 'Under ₦15,000', value: 'under-15k' },
  { label: '₦15,000+', value: '15k-plus' },
] as const

export type PriceOptionValue = (typeof PRICE_OPTIONS)[number]['value']

export function priceOptionToFilters(value: PriceOptionValue): Pick<EventsFilters, 'type' | 'minPrice' | 'maxPrice'> {
  switch (value) {
    case 'free':
      return { type: 'free' }
    case 'under-15k':
      return { maxPrice: 15000 }
    case '15k-plus':
      return { minPrice: 15000 }
    default:
      return {}
  }
}
