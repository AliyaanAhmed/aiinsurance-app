import { BedDouble, ChevronRight, Fingerprint, Globe2, HeartPulse, Layers3, ShieldCheck } from 'lucide-react'
import type { MedicalQuoteReference, QuoteFields } from '../../types/medicalQuote'
import { PanelCard, PanelFields } from './MedicalPanelPrimitives'

const labels: Readonly<Record<string, string>> = {
  'Plan code': 'Plan Code', 'Plan outpatient deductible': 'Plan Outpatient Deductible',
  'Plan factor': 'Plan Factor', 'Category deductible': 'Category Deductible',
  'Drug limit': 'Drug Limit', 'Drug copay': 'Drug Copay', 'Diagnostics copay': 'Diagnostics Copay',
  'Maternity limit': 'Maternity Limit', 'Maternity copay': 'Maternity Copay', 'Optional benefits': 'Optional Benefits',
}

function displayFields(fields: QuoteFields): QuoteFields {
  return fields.map(([label, value, binding]) => [labels[label] ?? label,
    label === 'TPA' ? value.toUpperCase() : value === 'Semi-private' ? 'Semi-Private' : value === 'Not covered' ? 'Not Covered' : value, binding])
}

export function MedicalPlanBenefitsPanel({ quote, onCompare }: { quote: MedicalQuoteReference; onCompare: () => void }) {
  const plan = Object.fromEntries(displayFields(quote.planSpecifications))
  const selected = quote.selectedPlans.rows[0]
  const ordered = ['Plan Code', 'Tier', 'TPA', 'Network', 'Scope', 'Room', 'Emirates', 'Plan Outpatient Deductible', 'Plan Factor']
  const specifications: QuoteFields = ordered.map((label) => [label, plan[label] ?? 'Not provided'])
  const benefits = displayFields(quote.benefits)
  const core = ['Category Deductible', 'Drug Limit', 'Drug Copay', 'Diagnostics Copay']
  return <div className="min-w-0 space-y-4">
    <PanelCard delay={30} className="border-primary/20 bg-primary/5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-white"><Layers3 aria-hidden="true" className="h-3.5 w-3.5" />Selected Plan</span>
            <span className="rounded-full border border-primary/20 bg-surface px-2.5 py-0.5 text-primary">Category {selected?.[0]}</span>
            <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-success">{plan.Tier}</span>
          </div>
          <h3 className="text-xl font-bold tracking-tight text-primary">{selected?.[1]}</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-mono"><Fingerprint aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" /><span className="break-all">Plan ID: {selected?.[2]}</span></span>
            <span className="inline-flex items-center gap-1.5"><Globe2 aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Scope: <strong className="text-foreground">{plan.Scope}</strong></span>
            <span className="inline-flex items-center gap-1.5"><BedDouble aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Room: <strong className="text-foreground">{plan.Room}</strong></span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 md:flex-col md:items-end">
          <p className="text-[11px] font-medium text-primary">Annual Limit</p><p className="text-xl font-bold tabular-nums text-primary">{plan['Annual aggregate limit']}</p>
          <button type="button" onClick={onCompare} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">Compare Plans<ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </PanelCard>
    <div className="grid items-stretch gap-4 lg:grid-cols-12">
      <PanelCard title={`Category ${selected?.[0]} · ${selected?.[1]}`} icon={ShieldCheck} delay={90} className="lg:col-span-5">
        <PanelFields fields={specifications} spanLabels={['Emirates']} rounded />
      </PanelCard>
      <PanelCard title={`Category ${selected?.[0]} Benefits · Dubai`} icon={HeartPulse} delay={150} className="lg:col-span-7" action={<span className="rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">Selected Benefits</span>}>
        <section className="mb-4"><h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Core & Pharmacy</h4><PanelFields fields={benefits.filter(([label]) => core.includes(label))} rounded /></section>
        <section><h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Maternity & Optional</h4><PanelFields fields={benefits.filter(([label]) => !core.includes(label))} spanLabels={['Optional Benefits']} rounded /></section>
      </PanelCard>
    </div>
  </div>
}
