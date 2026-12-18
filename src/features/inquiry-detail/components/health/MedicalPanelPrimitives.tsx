import type { ReactNode } from 'react'
import { MedicalEditableValue } from './MedicalEditing'
import type { LucideIcon } from 'lucide-react'
import type { QuoteFields } from '../../types/medicalQuote'
import { cn } from '../../../../lib/cn'
import { medicalPanelIcon } from './medicalPanelIcons'

export function PanelCard({ title, icon: Icon, subtitle, action, children, className, delay = 0, iconTile = false }: {
  title?: string; icon?: LucideIcon; subtitle?: string; action?: ReactNode; children: ReactNode
  className?: string; delay?: number; iconTile?: boolean
}) {
  return <section style={{ animationDelay: `${delay}ms` }} className={cn('min-w-0 rounded-2xl border border-border-soft bg-surface p-4 shadow-sm transition duration-200 hover:shadow-card motion-safe:animate-fade-up motion-reduce:transition-none sm:p-5', className)}>
    {title ? <header className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        {Icon ? iconTile ? <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary"><Icon aria-hidden="true" className="h-4 w-4" /></span> : <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" /> : null}
        <div className="min-w-0"><h3 className="text-sm font-semibold leading-tight">{title}</h3>{subtitle ? <p className="mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p> : null}</div>
      </div>
      {action}
    </header> : null}
    {children}
  </section>
}

export function PanelFields({ fields, className, spanLabels = [], rounded = false }: {
  fields: QuoteFields; className?: string; spanLabels?: readonly string[]; rounded?: boolean
}) {
  return <dl className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2', className)}>
    {fields.map(([label, value, binding]) => {
      const Icon = medicalPanelIcon(label)
      const muted = /^(not provided|not covered|none)$/i.test(value)
      return <div key={label} className={cn('min-w-0 space-y-1', spanLabels.includes(label) && 'sm:col-span-2')}>
        <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />{label}</dt>
        <dd className={cn('break-words border border-border-soft bg-surface-soft px-3.5 py-2 text-[13px] tabular-nums transition-colors hover:border-primary/30 focus-within:border-primary dark:bg-surface-muted/50', rounded ? 'rounded-xl' : 'rounded-lg', muted ? 'font-medium text-muted-foreground' : 'font-semibold')}>
          <MedicalEditableValue binding={binding} value={value}>{label === 'Website' && /^https?:\/\//i.test(value) ? <a href={value} target="_blank" rel="noreferrer" className="break-all text-primary hover:underline">{value}</a> : value}</MedicalEditableValue>
        </dd>
      </div>
    })}
  </dl>
}

export function MetricPills({ fields, dense = false }: { fields: QuoteFields; dense?: boolean }) {
  return <dl className={cn('flex flex-wrap items-center', dense ? 'gap-1.5' : 'gap-2.5')}>
    {fields.map(([label, value, binding]) => {
      const Icon = medicalPanelIcon(label)
      return <div key={label} className={cn('inline-flex items-center rounded-lg border border-border-soft bg-surface-soft dark:bg-surface-muted/50', dense ? 'gap-1.5 px-2 py-1' : 'gap-2.5 px-3 py-1.5')}>
        <dt className="flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-muted-foreground"><Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />{label}</dt>
        <dd className={cn('min-w-[22px] rounded-md border border-border-soft bg-surface py-0.5 focus-within:border-primary text-center text-[13px] font-bold tabular-nums', dense ? 'px-1.5' : 'px-2')}><MedicalEditableValue binding={binding} value={value} /></dd>
      </div>
    })}
  </dl>
}

