

export interface PolicyWorkspace {
  id: string
  policyNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  productName: string
  productId?: string
  issueDate: string
  expiryDate: string
  daysRemaining: number
  premiumAmount: number
  status: string
  reminderSent: boolean
  reminderCount: number
  notes: string
  inquiryId?: string
  inquiryName?: string
  quoteId?: string
  quoteName?: string
}
