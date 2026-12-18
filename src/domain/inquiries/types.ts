import type { RelatedParty, ReadinessMetric, WorkflowStep } from '../shared/types'
import type { QuoteSummary, QuoteResponse } from '../quotes/types'
import type { ConsequenceDefinition, ConsequenceResultSummary } from '../business-rules/types'
import type { RiCapacityCheckSummary } from '../reinsurance/types'

export interface InquirySummary {
  id: string
  name: string
  inquiryNumber: string
  inquiryType: string
  inquiryTypeValue?: number
  status: string
  inquiryStatusValue?: number
  accountId?: string
  accountName: string
  contactName: string
  brokerId?: string
  brokerName: string
  productId?: string
  productName: string
  planId?: string
  planName: string
  riskScore: number
  grossPremium: number
  totalInsured: number
  createdOn: string
  summary: string
  sharepointUrl: string
}

export interface InquiryDetail extends InquirySummary {
  riskDescription: string
  paymentTerm: string
  territorialScope: string
  coverType: string
  planDetails: string
  fee: number
  declaredValue: number
  basePremium: number
  vehicleValue?: string
  customerData?: string
  aiEvaluationJsonResponse?: string
  documentsUrl?: string
  tpa?: string
  tpaNetworkValue?: number | null
  tpaNetworkLabel?: string
  underwriterActionStatus?: number | null
  underwriterSubAction?: number | null
  totalCharge: number
  actionApplied?: boolean
  aiSummary: string
  account?: RelatedParty
  contact?: RelatedParty
  broker?: RelatedParty
  quotes: QuoteSummary[]
  quoteDetails: QuoteResponse[]
  readiness: ReadinessMetric[]
  workflow: WorkflowStep[]
  consequences: ConsequenceDefinition[]
  consequenceResults: ConsequenceResultSummary[]
  aiRuleGroups: InquiryRuleGroup[]
  notificationNotice?: {
    title: string
    messages: string[]
  }
  productRuleLinkNotice?: string
  emailTimeline: InquiryEmailSummary[]
  riCapacityChecks: RiCapacityCheckSummary[]
}

export interface InquiryRuleGroup {
  category: string
  rules: Array<{
    id: string
    name: string
    response: string
    evidence: string
    conditionMet: string
  }>
}

export interface InquiryEmailSummary {
  id: string
  subject: string
  body: string
  sender: string
  toRecipients: string
  regardingId?: string
  status: string
  direction: 'sent' | 'received'
  createdOn?: string
  attachments: InquiryEmailAttachment[]
}

export interface InquiryEmailAttachment {
  id: string
  name: string
  mimeType?: string
  sizeLabel?: string
}
