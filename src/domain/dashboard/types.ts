import type { InquirySummary } from '../inquiries/types'
import type { QuoteSummary } from '../quotes/types'

export interface KpiMetric {
  label: string
  value: number
  helper: string
  tone: 'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'info'
}

export interface ChartDatum {
  label: string
  value: number
}

export interface DashboardMetrics {
  previewMode: boolean
  greeting: string
  heroDescription: string
  heroMetrics: KpiMetric[]
  brokerEmailCount: number
  brokerEmailByInquiry: ChartDatum[]
  emailStatusMix: ChartDatum[]
  totalInquiries: number
  totalQuotes: number
  wonQuotes: number
  wonPremiumTotal: number
  inquiryToQuoteConversionRate: number
  quoteToWonConversionRate: number
  brokerEmailTrend: ChartDatum[]
  wonPremiumByProduct: ChartDatum[]
  wonPremiumByPlan: ChartDatum[]
  inquiryByBrokers: ChartDatum[]
  inquiryKpis: KpiMetric[]
  quoteKpis: KpiMetric[]
  renewalKpis: KpiMetric[]
  inquiryMix: ChartDatum[]
  quoteStatusMix: ChartDatum[]
  topProducts: ChartDatum[]
  recentInquiries: InquirySummary[]
  recentQuotes: QuoteSummary[]
  insightCards: Array<{
    title: string
    text: string
    tone: KpiMetric['tone']
  }>
}
