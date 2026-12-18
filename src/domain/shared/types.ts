import type { LucideIcon } from 'lucide-react'

export type AppRole = 'underwriter' | 'seniorUnderwriter' | 'administrator'

export type AccessBucket = 'leads' | 'products' | 'admin'

export interface RouteDefinition {
  path: string
  label: string
  bucket?: AccessBucket
  icon: LucideIcon
  group: string
  disabled?: boolean
}

export interface AppUser {
  name: string
  initials: string
  role: AppRole
  roleLabel: string
  email?: string
  phone?: string
}

export interface TableQueryState {
  search: string
  sortBy?: string
  descending?: boolean
}

export interface RelatedParty {
  accountType?: number
  customerProfile?: Record<string, string | number | undefined>
  id: string
  name: string
  email?: string
  phone?: string
  subtitle?: string
}

export interface ReadinessMetric {
  label: string
  value: number
  description: string
}

export interface WorkflowStep {
  label: string
  complete: boolean
  tone?: 'primary' | 'success' | 'warning' | 'secondary' | 'info'
}
