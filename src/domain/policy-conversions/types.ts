import type { InquiryEmailSummary } from '../inquiries/types'

export interface PolicyConversionSummary {
  id: string
  name: string
  paymentAmount: number
  customerName: string
  stage: string
  stageStatus: string
  createdOn: string
}

export interface AmlScreeningFormState {
  id?: string
  assignedToId: string
  clientName: string
  clientEmail: string
  clientType: string
  emailDate: string
  emailSubject: string
  premium: string
  remarks: string
  screeningStatus: string
  tradeLicense: string
  typeOfPolicy: string
}

export interface PolicyBookingFormState {
  id?: string
  productId: string
  customerContactId: string
  hundredPercentPremium: string
  hundredPercentSi: string
  adntcSharePremium: string
  branchId: string
  brokerCommissionPercent: string
  cedingCommissionPercent: string
  currentOldPolicyNo: string
  departmentId: string
  installments: string
  insuredAddress: string
  insuredCountry: string
  insuredEmirates: string
  insuredName: string
  insuredNationality: string
  inwardPolicyNo: string
  inwardRefNo: string
  newPolicyNo: string
  ourSharePercent: string
  periodFrom: string
  periodTo: string
  remarks: string
  requestNo: string
  transactionCurrencyId: string
  taxPercent: string
  transactionType: string
}

export interface PolicyConversionDetail extends PolicyConversionSummary {
  quoteId?: string
  quoteName?: string
  paymentLink: string
  paymentReference: string
  paymentStatus: string
  customerId?: string
  customerType?: 'account' | 'contact'
  notes: string
  aml: AmlScreeningFormState
  booking: PolicyBookingFormState
  emails: InquiryEmailSummary[]
}
