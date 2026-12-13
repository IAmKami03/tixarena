import { api } from '@/lib/api'

export type AdminRevenuePeriod = '7d' | '30d' | '12m'

export interface AdminOverviewNeedsAction {
  pendingEventsCount: number
  organizersToVerifyCount: number
  promotionsPendingCount: number
  pendingRefundsCount: number
  // null — there's no distinction in the data model yet between a routine
  // refund request and one that needs escalation. See getAdminOverview on
  // the server for the full explanation; the client renders this as
  // "not tracked yet" rather than a fake 0.
  refundsToInvestigateCount: number | null
}

export interface AdminOverviewStats {
  grossTicketSales: number
  platformRevenue: number
  platformRevenueChangePct: number | null
  heldInEscrow: number
  activeEventsCount: number
  activeOrganizersCount: number
}

export interface AdminOverviewTrustAndSafety {
  // null for both — no `flagged` field on Event and no Dispute model exist
  // yet. Rendered as "not tracked yet" on the client, not a fabricated count.
  flaggedEventsCount: number | null
  openPaymentDisputesCount: number | null
  refundRate30d: number
  newOrganizersToday: number
}

export interface AdminOverviewTopOrganizer {
  organizerId: string
  businessName: string
  grossSales: number
}

export interface AdminOverview {
  needsAction: AdminOverviewNeedsAction
  stats: AdminOverviewStats
  revenueSeries: { label: string; amount: number }[]
  trustAndSafety: AdminOverviewTrustAndSafety
  topOrganizers: AdminOverviewTopOrganizer[]
  // Always empty for now — no admin-action audit trail exists on the
  // server yet (approvals/rejections mutate the document directly rather
  // than writing a log entry). Typed now so the client's placeholder state
  // and the eventual real feed share one shape.
  recentActivity: { _id: string; message: string; actor: string; createdAt: string }[]
}

export const adminOverviewApi = {
  get: (period: AdminRevenuePeriod = '30d') => api.get<AdminOverview>(`/admin/overview?period=${period}`),
}
