import type { InquirySummary } from '../inquiries/types'
import type { EmailTemplateSummary, DocumentTemplateSummary } from '../templates/types'

export interface QuoteSummary {
  id: string
  inquiryId: string
  name: string
  status: string
  quoteStatusValue?: number
  productName: string
  planName: string
  totalPremium: number
  grossPremium: number
  vat: number
  aiSummary: string
  reason: string
  createdOn: string
}

export interface QuoteDetail extends QuoteSummary {
  loadingPremium: number
  benefitsName: string
  coverageName: string
  deductibleName: string
  exclusionName: string
  inclusionName: string
  warrantyName: string
  inquiry?: InquirySummary
  responses: QuoteResponse[]
  emailTemplates: EmailTemplateSummary[]
  documentTemplates: DocumentTemplateSummary[]
}

export interface QuotePlanComparison {
  id: string
  name: string
  response: string
  suggestedPlanDetails: string
  unmatchedPlanDetails: string
  quoteId?: string
  quoteName?: string
  createdOn?: string
}

export interface QuoteResponse {
  id: string
  businessRuleId?: string
  businessRuleName: string
  businessRuleCategory: string
  name: string
  response: string
  evidence: string
  conditionMet: string
  status: string
  confidenceScore?: number
}
