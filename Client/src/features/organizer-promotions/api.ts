import { api } from '@/lib/api'

export interface PromotionPackage {
  id: string
  label: string
  priceNaira: number
  durationDays: number
  description: string
  placementLabel: string
  popular?: boolean
}

export type PromotionStatus = 'pending' | 'approved' | 'rejected' | 'expired'

export interface MyPromotion {
  eventId: string
  eventTitle: string
  eventCoverImage?: string
  packageId: string
  packageLabel: string
  placementLabel?: string
  priceNaira: number | null
  startsAt: string | null
  endsAt: string | null
  status: PromotionStatus
  statusLabel: string
  paystackReference: string
  paid: boolean
}

export const organizerPromotionsApi = {
  listPackages: () => api.get<PromotionPackage[]>('/promotions/packages'),

  listMine: () => api.get<MyPromotion[]>('/promotions/mine'),

  request: (eventId: string, packageId: string) =>
    api.post<{ authorizationUrl: string; reference: string }>(`/events/${eventId}/promote`, { packageId }),
}
