import { MedicalEditableValue } from './MedicalEditing'
import {
  Activity, BadgeDollarSign, Calculator, CalendarCheck, Info, Landmark,
  Layers3, Package, Percent, Share2, Sigma, Wallet, type LucideIcon,
} from 'lucide-react'
import type { MedicalQuoteReference, QuoteFields, QuoteTableData } from '../../types/medicalQuote'
import { cn } from '../../../../lib/cn'
import { MedicalQuotePremium } from './MedicalQuotePremium'
import { PanelCard, MetricPills } from './MedicalPanelPrimitives'

const calculationFields: Readonly<Record<string, { label: string; icon: LucideIcon }>> = {
  'Product premium': { label: 'Product Premium', icon: Package },
  'Base premium': { label: 'Base Premium', icon: Layers3 },
  'Reference subtotal': { label: 'Reference Subtotal', icon: Sigma },
  'Annual premium': { label: 'Annual Premium', icon: CalendarCheck },
  'Network adjustment': { label: 'Network Adjustment', icon: Percent },
  'Network adjustment amount': { label: 'Adjustment Amount', icon: BadgeDollarSign },
  'Network-adjusted gross premium': { label: 'Adjusted Gross', icon: Share2 },
  'Plan VAT': { label: 'Plan VAT', icon: Landmark },
}

const ratingLabels: Readonly<Record<string, string>> = {
  'Group size': 'Group Size', 'MAF for all': 'MAF For All', 'MAF count': 'MAF Count',
  'Dependant contribution': 'Dependant Share',
}

function PricingTable({ data, caption, kind }: { data: QuoteTableData; caption: string; kind: 'category' | 'rate' | 'commission' }) {
  const premium = kind !== 'commission'
  return <div role="region" aria-label={caption} tabIndex={0} className="overflow-x-auto rounded-xl border border-border-soft outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
    <table className={cn('w-full border-collapse text-left text-xs tabular-nums', kind === 'category' ? 'min-w-[760px]' : kind === 'rate' ? 'min-w-[420px]' : 'min-w-[280px]')}>
      <caption className="sr-only">{caption}</caption>
      <thead><tr className="border-b border-border-soft bg-surface-soft text-[11px] text-muted-foreground dark:bg-surface-muted/70">
        {data.columns.map((column, index) => <th key={column} scope="col" className={cn('whitespace-nowrap px-3.5 py-2 font-medium', premium && index === data.columns.length - 1 && 'text-right')}>{column === 'Age band' ? 'Age Band' : column === 'Role & class' ? 'Role & Class' : column}</th>)}
      </tr></thead>
      <tbody className="divide-y divide-border-soft">{data.rows.map((row, rowIndex) => <tr key={rowIndex} className="transition-colors hover:bg-surface-soft/70 dark:hover:bg-surface-muted/50">
        {row.map((value, index) => <td key={data.columns[index]} className={cn('whitespace-nowrap px-3.5 py-2', (index === 0 || kind === 'commission') && 'font-semibold', premium && index === row.length - 1 && 'text-right font-bold', kind === 'category' && index === row.length - 1 && 'text-primary')}>{kind === 'category' && index === 0 ? <span className="rounded-full bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">{value}</span> : value}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

/** Pricing inputs and derived amounts from the current medical document. */
export function MedicalPricingPanel({ quote }: { quote: MedicalQuoteReference }) {
  const total = quote.calculation.find(([label]) => label === 'Total annual')?.[1] ?? 'Not provided'
  const selected = quote.selectedPlans.rows[0]
  const emirate = quote.company.find(([label]) => label === 'Registration Emirate')?.[1]
  const ratings: QuoteFields = quote.ratingFactors.map(([label, value, binding]) => [ratingLabels[label] ?? label, value, binding])
  return <div className="min-w-0 space-y-4">
    <div className="grid items-stretch gap-4 lg:grid-cols-12">
      <PanelCard title="Premium Calculation" icon={Calculator} iconTile subtitle={`${selected?.[1]} · Category ${selected?.[0]} · ${emirate}`} delay={30} className="flex flex-col lg:col-span-7" action={<span className="rounded-full bg-primary/5 px-3 py-1 text-[11px] font-semibold tabular-nums text-primary">Total: {total}</span>}>
        <div className="mb-3.5 rounded-xl border border-border-soft bg-surface-soft p-3 dark:bg-surface-muted/50">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-muted-foreground"><span>Premium Composition</span><span className="font-semibold text-foreground">{quote.premiumComposition.map((segment) => `${segment.label} ${segment.percent}%`).join(' · ')}</span></div>
          <div role="img" aria-label={quote.premiumComposition.map((segment) => `${segment.label} ${segment.percent}%`).join(', ')} className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface-muted">{quote.premiumComposition.map((segment) => <div key={segment.label} className={cn('h-full', segment.tone === 'warning' ? 'bg-warning' : segment.tone === 'success' ? 'bg-success' : 'bg-primary')} style={{ flex: `${segment.percent} 1 0%` }} />)}</div>
        </div>
        <dl className="grid flex-1 grid-cols-1 gap-x-5 gap-y-1.5 text-xs tabular-nums sm:grid-cols-2">
          {quote.calculation.filter(([key]) => key !== 'Total annual').map(([key, value, binding]) => {
            const { label, icon: Icon } = calculationFields[key] ?? { label: key, icon: Calculator }
            return <div key={key} className="flex items-center justify-between gap-2 border-b border-border-soft py-1.5"><dt className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground"><Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />{label}</dt><dd className="shrink-0 text-right font-semibold"><MedicalEditableValue binding={binding} value={value} /></dd></div>
          })}
        </dl>
        <p className="mt-3 flex items-start gap-2 rounded-lg border border-border-soft bg-primary/5 px-3.5 py-2 text-xs leading-5 text-primary"><Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" /><span>Gross premium already matches the recorded subtotal. The network adjustment is shown separately and hasn’t been added again.</span></p>
      </PanelCard>
      <div className="min-w-0 lg:col-span-5"><MedicalQuotePremium quote={quote} pricing /></div>
    </div>
    <PanelCard title="Rating Factors" icon={Activity} delay={150} action={<span className="text-[11px] text-muted-foreground">Underwriting Multipliers</span>}><MetricPills fields={ratings} dense /></PanelCard>
    <PanelCard title="Category Pricing" icon={Layers3} delay={210} action={<span className="rounded-full bg-primary/5 px-2.5 py-0.5 text-[11px] font-semibold text-primary">{quote.categoryPricing.rows.length} Category</span>}><PricingTable data={quote.categoryPricing} caption="Category pricing" kind="category" /></PanelCard>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <PanelCard title="Rate Table" icon={Calculator}><PricingTable data={quote.rateTable} caption="Rate table" kind="rate" /></PanelCard>
      <PanelCard title="Category Commission" icon={Wallet}><PricingTable data={quote.commission} caption="Category commission" kind="commission" /></PanelCard>
    </div>
  </div>
}
