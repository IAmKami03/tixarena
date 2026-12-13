import { api } from '@/lib/api'

export type EarningStatus = 'held' | 'ready' | 'paid' | 'free_no_payout'

export interface EarningByEvent {
  eventId: string
  eventTitle?: string
  grossSales: number
  commission: number
  earnings: number
  status: EarningStatus
}

export interface PayoutHistoryEntry {
  date: string
  amount: number
  bankLabel: string | null
  status: 'paid'
}

export interface OrganizerPayouts {
  earningsByEvent: EarningByEvent[]
  payoutHistory: PayoutHistoryEntry[]
}

export const organizerPayoutsApi = {
  get: () => api.get<OrganizerPayouts>('/organizers/payouts'),
}
