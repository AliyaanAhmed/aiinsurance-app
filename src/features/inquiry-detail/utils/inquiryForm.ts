import type { InquiryFormState } from '../types/workspace'

export function choiceValue(options: Array<{ value: number; label: string }>, label: string) {
  return String(options.find((option) => option.label.toLowerCase() === label.toLowerCase())?.value ?? '')
}

export function buildFormState(
  inquiry: {
    name: string
    productId?: string
    productName: string
    inquiryType: string
    inquiryTypeValue?: number
    status: string
    inquiryStatusValue?: number
    planId?: string
    planName: string
    brokerId?: string
    brokerName: string
    contactName: string
    coverType: string
    planDetails: string
    riskScore?: number
    riskDescription: string
    aiSummary: string
    totalInsured?: number
    territorialScope: string
    totalCharge?: number
    basePremium?: number
    underwriterActionStatus?: number | null
    underwriterSubAction?: number | null
    grossPremium?: number
    paymentTerm: string
    fee?: number
  },
  options: {
    products: Array<{ id: string; name: string }>
    plans: Array<{ id: string; name: string }>
    brokers: Array<{ id: string; name: string }>
    inquiryTypes: Array<{ value: number; label: string }>
    inquiryStatuses: Array<{ value: number; label: string }>
    coverTypes: Array<{ value: number; label: string }>
    paymentTerms: Array<{ value: number; label: string }>
  },
): InquiryFormState {
  return {
    name: inquiry.name,
    productId: inquiry.productId ?? options.products.find((item) => item.name === inquiry.productName)?.id ?? '',
    inquiryType:
      inquiry.inquiryTypeValue !== undefined
        ? String(inquiry.inquiryTypeValue)
        : choiceValue(options.inquiryTypes, inquiry.inquiryType),
    inquiryStatus:
      inquiry.inquiryStatusValue !== undefined
        ? String(inquiry.inquiryStatusValue)
        : choiceValue(options.inquiryStatuses, inquiry.status),
    planId: inquiry.planId ?? options.plans.find((item) => item.name === inquiry.planName)?.id ?? '',
    brokerId: inquiry.brokerId ?? options.brokers.find((item) => item.name === inquiry.brokerName)?.id ?? '',
    brokerAgentName: inquiry.contactName || 'No broker agent linked',
    planDetails: inquiry.planDetails ?? '',
    coverType: choiceValue(options.coverTypes, inquiry.coverType),
    riskScore: String(inquiry.riskScore ?? 0),
    riskDescription: inquiry.riskDescription,
    totalSumInsured: String(inquiry.totalInsured ?? 0),
    territorialScope: inquiry.territorialScope,
    noOfItems: '',
    basePremium: String(inquiry.basePremium ?? 0),
    underwriterActionStatus: inquiry.underwriterActionStatus == null ? '' : String(inquiry.underwriterActionStatus),
    underwriterSubAction: inquiry.underwriterSubAction == null ? '' : String(inquiry.underwriterSubAction),
    premiumToBeCharged: String(inquiry.totalCharge ?? 0),
    brokerage: '0',
    grossPremium: String(inquiry.grossPremium ?? 0),
    paymentTerm: choiceValue(options.paymentTerms, inquiry.paymentTerm),
    fee: String(inquiry.fee ?? 0),
    totalDeduction: '0',
  }
}

export function buildInquirySavePayload(
  form: InquiryFormState,
  overrides?: Partial<{
    inquiryStatus: number
    riskScore: number
  }>,
) {
  return {
    name: form.name,
    productId: form.productId || undefined,
    inquiryType: form.inquiryType ? Number(form.inquiryType) : undefined,
    inquiryStatus:
      overrides?.inquiryStatus ??
      (form.inquiryStatus ? Number(form.inquiryStatus) : undefined),
    planId: form.planId || undefined,
    brokerId: form.brokerId || undefined,
    planDetails: form.planDetails,
    coverType: form.coverType ? Number(form.coverType) : undefined,
    riskScore: overrides?.riskScore ?? (Number(form.riskScore) || 0),
    riskDescription: form.riskDescription,
    totalSumInsured: Number(form.totalSumInsured) || 0,
    territorialScope: form.territorialScope,
    noOfItems: form.noOfItems,
    basePremium: Number(form.basePremium) || 0,
    premiumToBeCharged: Number(form.premiumToBeCharged) || 0,
    brokerage: Number(form.brokerage) || 0,
    grossPremium: Number(form.grossPremium) || 0,
    paymentTerm: form.paymentTerm ? Number(form.paymentTerm) : undefined,
    fee: Number(form.fee) || 0,
    totalDeduction: Number(form.totalDeduction) || 0,
  }
}


export function findOptionLabel(
  options: Array<{ value: number; label: string }>,
  value: string,
  fallback: string,
) {
  return options.find((option) => String(option.value) === value)?.label ?? fallback
}

export function findOptionName(
  options: Array<{ id: string; name: string }>,
  value: string,
  fallback: string,
) {
  return options.find((option) => option.id === value)?.name ?? fallback
}







