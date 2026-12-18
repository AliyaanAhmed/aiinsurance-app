export interface InquiryFormState {
  name: string
  productId: string
  inquiryType: string
  inquiryStatus: string
  planId: string
  brokerId: string
  brokerAgentName: string
  planDetails: string
  coverType: string
  riskScore: string
  riskDescription: string
  totalSumInsured: string
  territorialScope: string
  noOfItems: string
  basePremium: string
  underwriterActionStatus: string
  underwriterSubAction: string
  premiumToBeCharged: string
  brokerage: string
  grossPremium: string
  paymentTerm: string
  fee: string
  totalDeduction: string
}

export interface EmailComposerState {
  sender: string
  toRecipients: string
  subject: string
  description: string
}


export interface InquiryEditorOptions {
  products: Array<{ id: string; name: string }>
  plans: Array<{ id: string; name: string; productId: string }>
  brokers: Array<{ id: string; name: string }>
  inquiryTypes: Array<{ value: number; label: string }>
  inquiryStatuses: Array<{ value: number; label: string }>
  coverTypes: Array<{ value: number; label: string }>
  paymentTerms: Array<{ value: number; label: string }>
}
