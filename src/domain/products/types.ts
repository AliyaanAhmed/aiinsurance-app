import type { AdminCatalogItem } from '../admin/types'

export interface ProductSummary {
  id: string
  name: string
  shortDetails: string
  status: string
  inquiryVolume: number
  premiumTotal: number
  insuredTotal: number
  emailAddress: string
  heading: string
}

export interface ProductWorkspace {
  summary?: ProductSummary
  metadata?: {
    arabicName: string
    premiumPercentage: string
    details: string
    shortDetails: string
    heading: string
    buyHeading: string
    buyButton: string
    slogan: string
    remarks: string
    terms: string
    emailAddress: string
    order: string
    status: 'draft' | 'publish'
    applyActionAutomatically: boolean
  }
  availablePlans: AdminCatalogItem[]
  availableRules: AdminCatalogItem[]
  associatedRuleIds: string[]
  relationshipNotice?: string
}
