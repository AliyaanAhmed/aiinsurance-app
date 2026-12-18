import type { QuoteFields } from '../../types/medicalQuote'
import { medicalPanelIcon } from './medicalPanelIcons'

/** Existing quote drawer fields. Main panels use MedicalPanelPrimitives. */
export function MedicalQuoteFields({ fields, columns = 2 }: { fields: QuoteFields; columns?: 1 | 2 | 4 }) {
  return <dl className={`grid min-w-0 gap-4 ${columns === 4 ? 'grid-cols-2 sm:grid-cols-4' : columns === 2 ? 'sm:grid-cols-2' : ''}`}>
    {fields.map(([label, value]) => {
      const Icon = medicalPanelIcon(label)
      return <div key={label} className="min-w-0 space-y-1.5">
        <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />{label}</dt>
        <dd className="min-h-11 break-words rounded-xl border border-border-soft bg-surface-soft px-4 py-2.5 text-[13px] font-semibold dark:bg-surface-muted/50">{value}</dd>
      </div>
    })}
  </dl>
}
