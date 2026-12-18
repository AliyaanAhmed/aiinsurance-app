import type { ChartDatum } from '../dashboard/types'

export interface AnalyticsSnapshot {
  totalPremium: number
  averageRiskScore: number
  renewalLoad: number
  quoteWinRate: number
  inquiryTrend: ChartDatum[]
  premiumTrend: ChartDatum[]
  productDistribution: ChartDatum[]
  statusDistribution: ChartDatum[]
  riskDistribution: ChartDatum[]
  drilldown: Array<{
    label: string
    inquiries: number
    quotes: number
    premium: number
  }>
  conversionFunnel: Array<{
    label: string
    value: number
    helper: string
    tone: 'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'info'
  }>
}
