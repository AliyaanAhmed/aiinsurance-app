

export interface EmailTemplateSummary {
  id: string
  name: string
  subject: string
  body: string
  category: string
  isActive: boolean
}

export interface DocumentTemplateSummary {
  id: string
  name: string
  content: string
}
