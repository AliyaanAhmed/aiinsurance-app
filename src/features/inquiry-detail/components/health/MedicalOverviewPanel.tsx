import type { ReactNode } from 'react'
import { Building2, ChevronRight, ContactRound, ShieldCheck, UsersRound } from 'lucide-react'
import type { MedicalQuoteReference } from '../../types/medicalQuote'
import { PanelCard, PanelFields, MetricPills } from './MedicalPanelPrimitives'
import { MedicalQuotePremium } from './MedicalQuotePremium'

export function MedicalOverviewPanel({ quote, underwriting, onMembers, onBenefits, onPricing }: {
  quote: MedicalQuoteReference; underwriting: ReactNode; onMembers: () => void; onBenefits: () => void; onPricing: () => void
}) {
  const company = Object.fromEntries(quote.company)
  const applicant = quote.contact.find(([label]) => label === 'Applicant')?.[1] ?? ''
  const [applicantName, applicantStatus] = applicant.split(' · ')
  const initials = applicantName.split(/\s+/).map((part) => part.charAt(0)).slice(0, 2).join('')
  const shortcut = (label: string, onClick: () => void) => <button type="button" onClick={onClick} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">{label}<ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /></button>
  return <div className="grid items-start gap-4 lg:grid-cols-12">
    <div className="min-w-0 space-y-4 lg:col-span-8">
      <PanelCard title="Company Details" icon={Building2} delay={30} action={<span className="rounded-full bg-primary/5 px-2.5 py-0.5 text-[11px] font-semibold text-primary">{company['Registration Emirate']}</span>}>
        <PanelFields fields={quote.company} className="sm:grid-cols-3" spanLabels={['Address']} />
      </PanelCard>
      <PanelCard title="Applicant & Contact" icon={ContactRound} delay={90} action={<div className="flex items-center gap-2 text-[11px]"><span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/5 font-semibold text-primary">{initials}</span><span className="font-semibold">{applicantName} <span className="font-normal text-muted-foreground">· {applicantStatus}</span></span></div>}>
        <PanelFields fields={quote.contact.filter(([label]) => label !== 'Applicant')} className="sm:grid-cols-3" />
      </PanelCard>
      <PanelCard title="Employee Summary" icon={UsersRound} delay={150} action={shortcut('View Members', onMembers)}><MetricPills fields={quote.employeeSummary} /></PanelCard>
      <PanelCard title="Coverage Summary" icon={ShieldCheck} delay={210} action={shortcut('View Benefits', onBenefits)}><PanelFields fields={quote.coverage} className="sm:grid-cols-2 lg:grid-cols-3" /></PanelCard>
    </div>
    <div className="min-w-0 space-y-4 lg:col-span-4">
      {underwriting}
      <MedicalQuotePremium quote={quote} onViewPricing={onPricing} />
    </div>
  </div>
}
