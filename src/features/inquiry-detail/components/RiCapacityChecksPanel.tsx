import { Link } from 'react-router-dom'
import { Calculator, LoaderCircle } from 'lucide-react'
import type { RiCapacityCheckSummary } from '../../../domain/app'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { formatCurrency, formatDate } from '../../../lib/formatters'
import { InlineSectionLoading } from './WorkspaceLoading'

export function RiCapacityChecksPanel({
  checks,
  loading,
  recalculating,
  onRecalculate,
}: {
  checks: RiCapacityCheckSummary[]
  loading: boolean
  recalculating: boolean
  onRecalculate: () => void
}) {
  return (
    <Card className="space-y-5 overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border-soft pb-5 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl font-semibold">RI Capacity Checks</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Review reinsurance capacity outcomes calculated against this inquiry.
            </p>
          </div>
        </div>
        <Button type="button" disabled={recalculating} onClick={onRecalculate}>
          {recalculating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />}
          {recalculating ? 'Checking...' : 'Run RI Capacity Check'}
        </Button>
      </div>

      {loading ? (
        <InlineSectionLoading
          title="Loading RI capacity checks"
          description="Capacity outcomes and treaty absorption details are refreshing."
        />
      ) : checks.length ? (
        <div className="overflow-hidden rounded-[24px] border border-border-soft">
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-surface-muted/80">
                <tr>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Check</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Outcome</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Sum Insured</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Retained</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Treaty Absorbed</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Excess to Place</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Treaty</th>
                  <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Calculated</th>
                </tr>
              </thead>
              <tbody>
                {checks.map((check) => (
                  <tr key={check.id} className="border-b border-border-soft/80 bg-surface transition duration-150 hover:bg-primary/5">
                    <td className="px-4 py-4">
                      <Link
                        to={`/reinsurance/ri-capacity-checks/${check.id}`}
                        className="inline-flex max-w-[260px] text-sm font-semibold text-primary transition hover:text-primary-dark hover:underline"
                      >
                        {check.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">{check.calculationSource}</p>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={riCapacityOutcomeTone(check.outcome)}>{check.outcome}</Badge>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold">{formatCurrency(check.sumInsured)}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{formatCurrency(check.retainedAmount)}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{formatCurrency(check.treatyAbsorbed)}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-primary">{formatCurrency(check.excessToPlace)}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{check.treatyName}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(check.calculatedOn ?? check.createdOn ?? '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Card className="border-dashed border-border bg-surface-soft/70 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Calculator className="h-6 w-6" />
          </div>
          <h4 className="mt-4 text-lg font-semibold">No RI capacity checks yet</h4>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Run a capacity check from Total Sum Insured or from this tab to generate the latest treaty and facultative placement outcome.
          </p>
        </Card>
      )}
    </Card>
  )
}

function riCapacityOutcomeTone(outcome: string): 'approved' | 'pending' | 'rejected' | 'info' | 'neutral' {
  const normalized = outcome.toLowerCase()
  if (normalized.includes('retention') || normalized.includes('treaty')) return 'approved'
  if (normalized.includes('facultative') || normalized.includes('refer')) return 'pending'
  if (normalized.includes('no treaty')) return 'rejected'
  if (normalized.includes('evaluated')) return 'neutral'
  return 'info'
}
