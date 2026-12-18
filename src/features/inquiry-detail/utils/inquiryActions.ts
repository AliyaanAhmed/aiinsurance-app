export function isConsequenceTemplateResult(type: string, action: string) {
  const normalizedType = type.trim().toLowerCase()
  const normalizedAction = action.trim().toLowerCase()
  return (
    normalizedType === 'document' ||
    normalizedType === 'email' ||
    normalizedAction === 'document' ||
    normalizedAction === 'email'
  )
}


export function canApplyConsequence(type: string, action?: string) {
  if (type === 'Risk') return true
  if (type !== 'Case Control') return false
  return toDisposition(action ?? '') !== null
}

export function toDisposition(action: string) {
  const normalized = action.replace(/\s+/g, ' ').trim().toLowerCase()
  if (normalized === 'decline') return 'Decline' as const
  if (normalized === 'refer to underwriter') return 'RefertoUnderwriter' as const
  if (normalized === 'escalate to head of aviation') return 'EscalatetoHeadofAviation' as const
  if (normalized === 'property or reinsurance team') return 'PropertyorReinsuranceTeam' as const
  return null
}

export const APPLIED_ACTION_STATUS_VALUE = 751820001

export function inquiryStatusValueForDisposition(
  disposition: 'Decline' | 'RefertoUnderwriter' | 'EscalatetoHeadofAviation' | 'PropertyorReinsuranceTeam',
) {
  if (disposition === 'Decline') return 751820011
  if (disposition === 'RefertoUnderwriter') return 751820010
  if (disposition === 'EscalatetoHeadofAviation') return 751820013
  if (disposition === 'PropertyorReinsuranceTeam') return 751820014
  return 0
}

export function inquiryStatusLabelForDisposition(
  disposition: 'Decline' | 'RefertoUnderwriter' | 'EscalatetoHeadofAviation' | 'PropertyorReinsuranceTeam',
) {
  if (disposition === 'Decline') return 'Decline'
  if (disposition === 'RefertoUnderwriter') return 'Refer to Underwriter'
  if (disposition === 'EscalatetoHeadofAviation') return 'Escalate to Head of Aviation'
  if (disposition === 'PropertyorReinsuranceTeam') return 'Property or Reinsurance Team'
  return 'Draft'
}

export function splitBusinessRuleName(value?: string) {
  const [name] = (value ?? '').split('-')
  return name?.trim() || 'Business Rule'
}

export function isConsequenceApplied(value?: number) {
  return value === APPLIED_ACTION_STATUS_VALUE
}

export function getSharePointFolderName(value: string) {
  const clean = value.trim().replace(/\/+$/, '')
  if (!clean) return ''
  const parts = clean.split('/')
  return parts[parts.length - 1] ?? clean
}

export function getConsequenceRuleName(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'Unnamed Business Rule'

  const separatorIndex = trimmed.lastIndexOf('-')
  if (separatorIndex <= 0) return trimmed

  return trimmed.slice(0, separatorIndex).trim().replace(/[.]+$/, '').trim() || trimmed
}
