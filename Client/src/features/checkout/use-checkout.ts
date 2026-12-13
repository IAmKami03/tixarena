import { useMutation, useQuery } from '@tanstack/react-query'
import { checkoutApi } from '@/features/checkout/api'
import type { CheckoutItemInput, GuestContactInput } from '@/features/checkout/types'

export function useInitializeCheckout() {
  return useMutation({
    mutationFn: ({ eventId, items, guest }: { eventId: string; items: CheckoutItemInput[]; guest?: GuestContactInput }) =>
      checkoutApi.initialize(eventId, items, guest),
  })
}

export function useRsvpFreeEvent() {
  return useMutation({
    mutationFn: ({ eventId, guests, guest }: { eventId: string; guests?: number; guest?: GuestContactInput }) =>
      checkoutApi.rsvpFree(eventId, guests, guest),
  })
}

// Polls GET /tickets/orders/:reference every 2s until the order is no
// longer 'pending', or ~40s pass (getOrderByReference self-heals a
// pending order by re-verifying with Paystack on every call — this ceiling
// is only for the case where even that keeps failing, e.g. Paystack's API
// being unreachable, so the callback page can stop spinning and say so
// instead of polling forever).
const MAX_POLL_ATTEMPTS = 20

export function useOrderStatus(reference: string | undefined) {
  return useQuery({
    queryKey: ['orders', reference],
    queryFn: () => checkoutApi.getOrderByReference(reference as string),
    enabled: Boolean(reference),
    refetchInterval: query => {
      const status = query.state.data?.data.status
      if (status !== 'pending') return false
      return query.state.dataUpdateCount < MAX_POLL_ATTEMPTS ? 2000 : false
    },
  })
}
