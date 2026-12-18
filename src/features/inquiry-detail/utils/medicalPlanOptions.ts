import type { MedicalQuoteReference, QuoteTableData } from '../types/medicalQuote'

export interface MedicalPlanOption {
  key: string
  category: string
  name: string
  line: string
  provider: string
  coverage: string
  premiumLabel: string
  premium: number | null
  finalized: boolean
}

function readOptions(table: QuoteTableData): MedicalPlanOption[] {
  return table.rows.map((row, index) => {
    const get = (column: string) => row[table.columns.indexOf(column)] ?? ''
    const category = get('Category')
    const name = get('Plan').replace(/\s*·\s*Finalized$/i, '')
    const line = get('Line')
    const provider = get('Provider')
    const coverage = get('Coverage')
    const premiumLabel = get('Annual premium')
    const amount = premiumLabel.replace(/[^\d.-]/g, '')
    const number = amount ? Number(amount) : NaN
    const premium = Number.isFinite(number) && number >= 0 ? number : null
    return { key: table.rowKeys?.[index] ?? JSON.stringify([category, name, line, provider, coverage, premiumLabel]), category, name, line, provider, coverage, premiumLabel, premium, finalized: false }
  })
}

export function medicalPlanOptions(quote: MedicalQuoteReference) {
  const finalized = readOptions(quote.finalizedPlans).map((option) => ({ ...option, finalized: true }))
  const finalizedKeys = new Set(finalized.map((option) => option.key))
  const options = readOptions(quote.generatedOptions)
    .map((option) => ({ ...option, finalized: finalizedKeys.has(option.key) }))
    .sort((left, right) => (left.premium ?? Infinity) - (right.premium ?? Infinity))
  return { finalized, options }
}

export function monthlyPlanPremium(premium: number | null) {
  return premium === null ? 'Not provided' : new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(premium / 12)
}
