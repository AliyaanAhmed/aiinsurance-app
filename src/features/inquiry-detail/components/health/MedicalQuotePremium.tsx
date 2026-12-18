import { ChevronRight, ReceiptText } from 'lucide-react'
import type { MedicalQuoteReference } from '../../types/medicalQuote'
import { PanelCard } from './MedicalPanelPrimitives'
import { medicalPanelIcon } from './medicalPanelIcons'
import { Button } from '../../../../components/ui/Button'

export function MedicalQuotePremium({ quote, onViewPricing, pricing = false }: { quote: MedicalQuoteReference; onViewPricing?: () => void; pricing?: boolean }) {
  return <PanelCard title="Premium Breakdown" icon={ReceiptText} iconTile={pricing} delay={90} className="h-full" action={pricing ? <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">Finalized</span> : undefined}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
      <div><p className="text-[11px] font-medium text-primary">Annual Premium Payable</p>
        <p className="mt-0.5 text-[32px] font-bold leading-tight tracking-tight tabular-nums text-primary"><span className="mr-1 text-sm font-semibold">AED</span>{quote.annualPayable.replace(/^AED\s*/, '')}</p>
        {!pricing ? <p className="mt-0.5 text-xs text-muted-foreground">{quote.monthlyEquivalent} / Month Equivalent</p> : null}
      </div>
      {pricing ? <div className="shrink-0 rounded-md border border-primary/20 bg-surface px-3 py-1.5 text-right"><p className="text-[11px] text-muted-foreground">Monthly Equiv.</p><p className="text-xs font-bold text-primary">{quote.monthlyEquivalent}</p></div> : null}
    </div>
    <dl className="divide-y divide-border-soft text-xs tabular-nums">{quote.premium.map(([label, value], index) => {
      const Icon = medicalPanelIcon(label)
      const total = pricing && index === quote.premium.length - 1
      return <div key={label} className="flex items-center justify-between gap-2 py-2"><dt className={`inline-flex items-center gap-1.5 ${total ? 'font-medium' : 'text-muted-foreground'}`}><Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />{label}</dt><dd className={total ? 'text-right font-bold text-primary' : 'text-right font-semibold'}>{value}</dd></div>
    })}</dl>
    {onViewPricing ? <Button type="button" variant="ghost" size="sm" className="mt-2.5 w-full rounded-lg bg-primary/5 text-primary hover:bg-primary hover:text-white" onClick={onViewPricing}>View Full Pricing<ChevronRight className="h-4 w-4" /></Button> : null}
  </PanelCard>
}
