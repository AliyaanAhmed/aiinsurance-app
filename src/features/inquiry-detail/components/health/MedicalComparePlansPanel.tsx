import { useState } from 'react'
import { Building2, Check, GitCompareArrows, ShieldCheck } from 'lucide-react'
import type { MedicalQuoteReference } from '../../types/medicalQuote'
import { medicalPlanOptions, monthlyPlanPremium } from '../../utils/medicalPlanOptions'
import { cn } from '../../../../lib/cn'
import { PanelCard } from './MedicalPanelPrimitives'
import { MedicalComparisonDialog } from './MedicalComparisonDialog'
import type { MedicalDocument } from '../../utils/medicalWorkspace'

export function MedicalComparePlansPanel({ quote, onSelectPlan, document }: { quote: MedicalQuoteReference; document: MedicalDocument; onSelectPlan?: (category: string, name: string) => void }) {
  const [provider, setProvider] = useState('All')
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const { finalized, options } = medicalPlanOptions(quote)
  const providerOrder = ['NAS', 'GlobeMed', 'Nextcare']
  const providers = ['All', ...new Set([...providerOrder.filter((name) => options.some((option) => option.provider === name)), ...options.map((option) => option.provider)])]
  const visible = options.filter((option) => provider === 'All' || option.provider === provider)
  const prices = options.flatMap((option) => option.premium === null ? [] : [option.premium])
  const lowest = prices.length ? Math.min(...prices) : null
  const highest = prices.length ? Math.max(...prices) : 0
  return <div className="min-w-0 space-y-4">
    {finalized.map((plan) => <PanelCard key={plan.key} delay={30} className="border-primary/20 bg-primary/5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold"><span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-white"><Check aria-hidden="true" className="h-3.5 w-3.5" />Finalized Plan</span><span className="rounded-full border border-primary/20 bg-surface px-2.5 py-0.5 text-primary">Category {plan.category}</span></div>
          <h3 className="text-xl font-bold tracking-tight text-primary">{plan.name}</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span>{plan.line}</span><span className="inline-flex items-center gap-1.5"><Building2 aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Provider: <strong className="text-foreground">{plan.provider}</strong></span><span className="inline-flex items-center gap-1.5"><ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Coverage: <strong className="text-foreground">{plan.coverage}</strong></span></div>
        </div>
        <div className="shrink-0 space-y-1 md:text-right"><p className="text-[11px] font-medium text-primary">Annual Premium</p><p className="text-xl font-bold tabular-nums text-primary">{plan.premiumLabel}</p><p className="text-[11px] tabular-nums text-primary">{monthlyPlanPremium(plan.premium)} / mo equiv.</p></div>
      </div>
    </PanelCard>)}
    <PanelCard delay={90}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold"><GitCompareArrows aria-hidden="true" className="h-5 w-5 text-primary" />Generated Options<span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">{options.length} Plans</span></h3>
        <div className="flex flex-wrap items-center gap-2"><div role="group" aria-label="Filter plans by provider" className="flex flex-wrap gap-1.5">{providers.map((name) => <button key={name} type="button" aria-pressed={provider === name} onClick={() => setProvider(name)} className={cn('rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30', provider === name ? 'border-primary bg-primary text-white' : 'border-border-soft bg-surface-soft text-muted-foreground hover:text-foreground dark:bg-surface-muted/50')}>{name}</button>)}</div><button type="button" disabled={selectedKeys.length < 2} onClick={() => setCompareOpen(true)} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-45">Compare selected ({selectedKeys.length})</button></div>
      </header>
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((plan) => <article key={plan.key} className={cn('flex min-w-0 flex-col justify-between gap-3 rounded-xl border p-4 transition duration-200 hover:shadow-soft', plan.finalized ? 'border-2 border-primary bg-primary/5 shadow-sm' : 'border-border-soft bg-surface-soft hover:border-primary/40 dark:bg-surface-muted/40')}>
          <div><div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold"><span className={cn('rounded-full border bg-surface px-2.5 py-0.5', plan.finalized ? 'border-primary/30 text-primary' : 'border-border-soft text-muted-foreground')}>{plan.provider}</span>
            {plan.finalized ? <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-success"><Check aria-hidden="true" className="h-3 w-3" />Finalized</span> : plan.premium !== null && plan.premium === lowest ? <span className="rounded-full bg-primary/5 px-2 py-0.5 text-primary">Lowest Price</span> : <span className="rounded-full bg-surface-muted px-2 py-0.5 text-muted-foreground">Category {plan.category}</span>}
          </div><h4 className="text-sm font-bold">{plan.name}</h4><p className="mt-0.5 text-xs text-muted-foreground">{plan.coverage} · Category {plan.category}</p></div>
          <div className="space-y-2"><div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-muted"><div className={cn('h-full rounded-full', plan.finalized ? 'bg-primary' : 'bg-primary/70')} style={{ width: `${highest && plan.premium !== null ? plan.premium / highest * 100 : 0}%` }} /></div><div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border-soft pt-2"><span className={cn('text-[11px]', plan.finalized ? 'font-medium text-primary' : 'text-muted-foreground')}>{plan.finalized ? 'Selected' : plan.line}</span><span className={cn('text-base font-bold tabular-nums', plan.finalized && 'text-primary')}>{plan.premiumLabel}</span></div></div>
          <div className="flex items-center justify-between gap-2"><label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground"><input type="checkbox" checked={selectedKeys.includes(plan.key)} onChange={() => setSelectedKeys((current) => current.includes(plan.key) ? current.filter((key) => key !== plan.key) : [...current, plan.key])} className="h-4 w-4 accent-[hsl(var(--primary))]" />Compare</label>{onSelectPlan ? <button type="button" className="rounded-lg border border-primary/30 px-3 py-2 text-xs font-semibold text-primary" onClick={() => onSelectPlan(plan.category, plan.name)}>Select for Category {plan.category}</button> : null}</div>
        </article>)}
      </div>
    </PanelCard>
    {compareOpen ? <MedicalComparisonDialog options={options.filter((plan) => selectedKeys.includes(plan.key))} onClose={() => setCompareOpen(false)} onSelect={onSelectPlan} document={document} /> : null}
  </div>
}
