import { api } from '@/lib/api'

export interface AdminRevenue {
  grossTicketSales: number
  commissionRevenue: number
  promotionRevenue: number
  platformRevenue: number
  topEarningEvents: { eventId: string; eventTitle?: string; organizerName: string; commission: number }[]
  monthlyBreakdown: { label: string; grossSales: number; commission: number; promotion: number; total: number }[]
}

export const adminRevenueApi = {
  get: () => api.get<AdminRevenue>('/admin/revenue'),
}
