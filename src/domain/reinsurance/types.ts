

export interface RiCapacityCheckSummary {
  id: string
  name: string
  outcome: string
  calculationSource: string
  sumInsured: number
  retainedAmount: number
  treatyAbsorbed: number
  excessToPlace: number
  treatyName: string
  calculatedOn?: string
  createdOn?: string
}
