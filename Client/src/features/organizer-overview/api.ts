import { api } from '@/lib/api'

export interface OrganizerOverviewEvent {
  _id: string
  title: string
  slug: string
  coverImage?: string
  category?: string
  startDate?: string
  soldCount: number
  capacity: number | null
  status: 'draft' | 'pending_approval' | 'rejected' | 'cancelled' | 'postponed' | 'sold_out' | 'live' | 'past'
  statusLabel: string
}

export interface OrganizerOverview {
  ticketsSold: number
  ticketsSoldChangePct: number | null
  revenue: number
  revenueChangePct: number | null
  liveEventsCount: number
  payoutDue: number
  nextPayoutInDays: number | null
  recentEvents: OrganizerOverviewEvent[]
  revenueSeries: { label: string; amount: number }[]
  ticketsByType: { name: string; count: number; percentage: number }[]
}

export type RevenuePeriod = '7d' | '30d' | '1m'

export const organizerOverviewApi = {
  get: (period: RevenuePeriod = '30d') => api.get<OrganizerOverview>(`/organizers/overview?period=${period}`),
}
