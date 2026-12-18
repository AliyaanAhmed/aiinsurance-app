/** Medical panel display model with optional source bindings for inline inputs. */
export type QuoteFields = ReadonlyArray<readonly [label: string, value: string, binding?: string]>

export interface QuoteTableData {
  rowKeys?: readonly string[]
  cellBindings?: ReadonlyArray<ReadonlyArray<string | undefined>>
  columns: readonly string[]
  rows: ReadonlyArray<readonly string[]>
}

export interface MedicalQuoteReference {
  memberChoices?: ReadonlyArray<{ id: string; name: string }>
  categoryChoices?: readonly string[]
  reference: string
  status: string
  annualPayable: string
  monthlyEquivalent: string
  premiumComposition: ReadonlyArray<{ label: string; percent: number; tone: 'primary' | 'warning' | 'success' }>
  company: QuoteFields
  contact: QuoteFields
  employeeSummary: QuoteFields
  coverage: QuoteFields
  census: QuoteFields
  censusSummary: string
  censusTable: QuoteTableData
  member: { name: string; fields: QuoteFields; mafVerified: boolean; monthlyPremium: string; pricingKey?: string }
  memberPricing: QuoteTableData
  selectedPlans: QuoteTableData
  planSpecifications: QuoteFields
  benefits: QuoteFields
  finalizedPlans: QuoteTableData
  generatedOptions: QuoteTableData
  calculation: QuoteFields
  ratingFactors: QuoteFields
  premium: QuoteFields
  categoryPricing: QuoteTableData
  rateTable: QuoteTableData
  commission: QuoteTableData
  submission: QuoteFields
  identifiers: QuoteFields
  hero: QuoteFields
}
