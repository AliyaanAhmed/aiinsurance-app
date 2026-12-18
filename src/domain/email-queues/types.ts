

export interface EmailQueueSummary {
  id: string
  name: string
  mailbox: string
  inquiryId?: string
  inquiryName: string
  bodyPreview: string
  status: string
  createdOn?: string
  modifiedOn?: string
}

export interface EmailQueueDetail extends EmailQueueSummary {
  emailBody: string
}
