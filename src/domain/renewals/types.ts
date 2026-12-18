

export interface RenewalSummary {
  id: string
  policyNumber: string
  client: string
  product: string
  expiryDate: string
  daysRemaining: number
  status: string
  reminderCount: number
  premiumTotal: number
  reminderSent?: boolean
  inquiryId?: string
  quoteId?: string
}
