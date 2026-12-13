import { useMutation, useQuery } from '@tanstack/react-query'
import { organizerPromotionsApi } from '@/features/organizer-promotions/api'

export function usePromotionPackages() {
  return useQuery({
    queryKey: ['promotions', 'packages'],
    queryFn: () => organizerPromotionsApi.listPackages(),
    select: response => response.data,
    staleTime: 60 * 60 * 1000, // pricing/packages barely change — no reason to refetch often
  })
}

export function useMyPromotions(options?: { refetchInterval?: number }) {
  return useQuery({
    queryKey: ['organizer', 'promotions', 'mine'],
    queryFn: () => organizerPromotionsApi.listMine(),
    select: response => response.data,
    refetchInterval: options?.refetchInterval,
  })
}

export function useRequestPromotion() {
  return useMutation({
    mutationFn: ({ eventId, packageId }: { eventId: string; packageId: string }) =>
      organizerPromotionsApi.request(eventId, packageId),
  })
}
