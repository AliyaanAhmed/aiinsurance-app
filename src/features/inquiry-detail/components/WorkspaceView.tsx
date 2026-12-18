import { LayoutGrid, Rows3 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border-soft bg-surface-soft p-4">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-base font-semibold">{value}</p>
    </div>
  )
}

export function ViewToggle({
  value,
  onChange,
}: {
  value: 'card' | 'table'
  onChange: (value: 'card' | 'table') => void
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-border-soft bg-surface-muted/80 p-1">
      <Button
        type="button"
        variant={value === 'card' ? 'primary' : 'ghost'}
        size="sm"
        className="rounded-full"
        onClick={() => onChange('card')}
      >
        <LayoutGrid className="h-4 w-4" />
        Card View
      </Button>
      <Button
        type="button"
        variant={value === 'table' ? 'primary' : 'ghost'}
        size="sm"
        className="rounded-full"
        onClick={() => onChange('table')}
      >
        <Rows3 className="h-4 w-4" />
        Table View
      </Button>
    </div>
  )
}
