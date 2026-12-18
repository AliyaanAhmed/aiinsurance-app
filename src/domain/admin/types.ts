

export type AdminEntityKey =
  | 'policies'
  | 'plans'
  | 'coverages'
  | 'benefits'
  | 'inclusions'
  | 'exclusions'
  | 'warranties'
  | 'deductibles'
  | 'business-rules'
  | 'accounts'
  | 'contacts'
  | 'brokers'
  | 'business-units'
  | 'users'
  | 'email-templates'
  | 'document-templates'

export interface AdminCatalogItem {
  id: string
  name: string
  description: string
  status: string
  context: string
  contextTone?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'
  detail?: string
  productId?: string
  planId?: string
  basePremium?: number
  minimumSumInsured?: number
  maximumSumInsured?: number
  cealing?: number
  floor?: number
}

export interface AdminCatalogStats {
  total: number
  active: number
  linked: number
  unassigned: number
}

export interface AdminCatalogDataset {
  entity: AdminEntityKey
  title: string
  description: string
  createLabel: string
  records: AdminCatalogItem[]
  stats: AdminCatalogStats
}

export interface AdminDetailField {
  label: string
  value: string
}

export interface AdminDetailRecord {
  id: string
  title: string
  description: string
  status: string
  eyebrow: string
  fields: AdminDetailField[]
}
