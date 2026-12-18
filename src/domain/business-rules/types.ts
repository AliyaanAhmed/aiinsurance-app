

export interface ConsequenceDefinition {
  id: string
  businessRuleId?: string
  businessRuleName: string
  name: string
  action: string
  type: string
  notificationText: string
  documentTemplateId?: string
  documentTemplateName?: string
  emailTemplateId?: string
  emailTemplateName?: string
  riskScore?: number
  riskSummary?: string
  ratingAdd?: number
  ratingMultiply?: number
}

export interface ConsequenceResultSummary {
  id: string
  consequenceId?: string
  consequenceName: string
  name: string
  action: string
  type: string
  typeValue?: string
  actionStatusValue?: number
  actionStatusLabel?: string
  documentTemplateId?: string
  documentTemplateName?: string
  emailTemplateId?: string
  emailTemplateName?: string
  riskScore?: number
  riskSummary?: string
  ratingAdd?: number
  ratingMultiply?: number
  createdOn?: string
}
