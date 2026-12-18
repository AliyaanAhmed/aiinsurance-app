import type { ReactNode } from 'react'
import { Activity, ChevronDown, BadgeCheck, CheckCheck, FileText, Globe, HeartPulse, Info, Layers, Lightbulb, ListChecks, Scale, ShieldCheck, Sparkles, TrendingDown, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { evaluationObject as object } from '../../../../lib/healthAiEvaluation'

type Row = Record<string, unknown>
const rows = (value: unknown): Row[] => Array.isArray(value) ? value.map(object) : []
const unwrap = (value: unknown): unknown => {
  const result = object(value)
  return result.status === 'ready' ? result.data : value
}
const money = (value: unknown) => typeof value === 'number' ? new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', maximumFractionDigits: 2 }).format(value) : 'Not Provided'
function Heading({ icon: Icon, children, action }: { icon: LucideIcon; children: ReactNode; action?: ReactNode }) {
  return <div className="air-heading"><h4><Icon size={16} />{children}</h4>{action}</div>
}
function Chip({ children, tone = '' }: { children: ReactNode; tone?: string }) { return <span className={'air-chip ' + tone}>{children}</span> }
function Panel({ title, icon, children, action, className = '' }: { title: string; icon: LucideIcon; children: ReactNode; action?: ReactNode; className?: string }) {
  return <details open className={'air-glass ' + className}><summary><Heading icon={icon} action={action}>{title}</Heading><ChevronDown size={16} className="air-chevron" /></summary><div className="air-panel-body">{children}</div></details>
}
function TextLines({ value }: { value: unknown }) {
  const items = Array.isArray(value) ? value : typeof value === 'string' ? [value] : []
  return <div className="air-lines">{items.map((item, index) => <p key={index}>{String(item)}</p>)}</div>
}

export function MedicalAiReferenceBody({ section, data, customer }: { section: string; data: Row; customer: Row }) {
  const quote = object(customer.quote)
  const pricing = object(quote.pricing)
  const breakdown = object(customer.pricingBreakdown)
  const census = rows(quote.census)
  const employees = census.filter(member => member.relation === 'Employee').length
  const lives = census.length || pricing.members
  const categories = rows(quote.categories)
  const summary = unwrap(data.quoteSummary)
  const stage = object(unwrap(data.overview))
  const checks = rows(unwrap(data.submissionChecks))
  const headline = object(unwrap(data.censusSummary))
  const benchmark = object(unwrap(data.premiumAnalysis))
  const suggestions = rows(unwrap(data.benefitSuggestions))
  const ageMatch = String(headline.headline ?? (Array.isArray(summary) ? summary.join(' ') : '')).match(/average age (\d+(?:\.\d+)?)/i)
  const averageAge = ageMatch?.[1]
  const start = typeof quote.startDate === 'string' ? new Date(quote.startDate).toLocaleDateString('en-GB') : ''
  if (section === 'members') return <div className="air-reference"><Panel title="Census Summary" icon={Users} action={<div className="air-chips"><Chip>{String(lives ?? 0)} Lives</Chip><Chip>{employees} Employees</Chip><Chip>{census.length - employees} Dependants</Chip>{averageAge && <Chip>Avg. Age {averageAge}</Chip>}</div>}>
    <div className="air-member-grid"><div className="air-sub air-headline"><span>Headline</span><p>{String(headline.headline ?? 'No census summary available.')}</p><div className="air-chips">{categories.map(category => <Chip key={String(category.letter)}>Cat {String(category.letter)}: {census.filter(member => member.category === category.letter).length}</Chip>)}</div></div>
    <div className="air-bullets">{(Array.isArray(headline.bullets) ? headline.bullets : []).map((bullet, i) => <div className="air-sub" key={i}><Users size={15} /><p>{String(bullet)}</p></div>)}</div></div>
  </Panel><footer className="air-footer"><span><Sparkles size={13} />AI-generated ? Review before use</span><span>{String(lives ?? 0)} Total Lives</span></footer></div>
  if (section === 'compare') return <div className="air-reference air-two">{rows(data.categories).map(category => <Panel key={String(category.category)} title={'Category ' + String(category.category) + ' · Key Differences'} icon={Scale} action={<Chip>{census.filter(member => member.category === category.category).length} Lives</Chip>}>
    <div className="air-lines">{(Array.isArray(unwrap(category.result)) ? unwrap(category.result) as unknown[] : []).map((line, i) => { const Icon = [TrendingDown, ShieldCheck, Globe, HeartPulse][i % 4]; return <div className="air-sub" key={i}><Icon size={16} /><p>{String(line)}</p></div> })}</div>
  </Panel>)}<footer className="air-footer" style={{gridColumn:"1 / -1"}}><span><Sparkles size={13} />AI-generated ? Review before use</span><span>Categories {categories.map(item => String(item.letter)).join(" & ")}</span></footer></div>
  return <div className="air-reference">
    {section === 'pricing' && <div className="air-metrics">{[['Annual Premium Payable', breakdown.totalAnnual], ['Monthly Equivalent', breakdown.monthlyEquivalent], ['Gross Premium', breakdown.annualPremium], ['VAT (' + String(breakdown.vatPercent ?? 5) + '%)', breakdown.vat]].map(([name, value]) => <div className="air-glass" key={String(name)}><span>{String(name)}</span><strong>{money(value)}</strong></div>)}</div>}
    <div className={section === 'overview' ? 'air-overview-grid' : 'air-two'}>
      {section === 'overview' ? <>
        <Panel title="Quote Summary" icon={FileText} action={<div className="air-chips"><Chip>{String(lives ?? 0)} Lives</Chip>{start && <Chip>Start {start}</Chip>}{averageAge && <Chip>Avg. Age {averageAge}</Chip>}</div>}><TextLines value={summary} /></Panel>
        <Panel title="Overview" icon={Activity} action={stage.stage ? <Chip tone="success">{String(stage.stage)}</Chip> : undefined}><div className="air-lines">{[['Stage', stage.stage], ['Happened', stage.happened], ['Next', stage.next]].map(([name, value]) => <div className="air-sub air-status" key={String(name)}><span>{String(name)}</span><strong>{String(value ?? 'Not Provided')}</strong></div>)}</div></Panel>
      </> : <>
        <Panel title="Premium Analysis" icon={BadgeCheck} action={benchmark.level ? <Chip tone={benchmark.level === 'ok' ? 'success' : 'warning'}>{benchmark.level === 'ok' ? 'Within Range' : String(benchmark.level)}</Chip> : undefined}><p>{String(benchmark.text ?? 'Premium analysis is unavailable.')}</p>{benchmark.why ? <div className="air-sub air-reason">{String(benchmark.why)}</div> : null}</Panel>
        <Panel title="Quote Summary" icon={FileText} action={typeof pricing.total === 'number' && typeof lives === 'number' && lives > 0 ? <Chip>{money(pricing.total / lives)} / member</Chip> : undefined}><TextLines value={summary} /></Panel>
      </>}
    </div>
    {section === 'overview' ? <Panel title="Submission Checks" icon={ListChecks} action={<div className="air-chips"><Chip tone="warning">{checks.filter(check => check.level === 'warning').length} Warnings</Chip><Chip tone="info">{checks.filter(check => check.level === 'info').length} Info</Chip></div>}><div className="air-two">{checks.map((check, i) => <div className="air-glass air-check" key={i}><div className="air-heading"><Chip tone={String(check.level)}><Info size={12} />{String(check.level)}</Chip><Chip>Step {String(check.step ?? '')}</Chip></div><p>{String(check.text)}</p></div>)}</div></Panel>
      : <><Panel title="Benefit Suggestions" icon={Lightbulb} action={<Chip>{suggestions.length} Cost-Saving Options</Chip>}><div className="air-benefit-list">{suggestions.map((item, i) => <div className="air-benefit-row" key={i}><div className="air-heading"><Chip>Cat {String(item.letter)} · {String(item.benefit)}</Chip><Chip tone="success">Save {money(item.save)}/yr</Chip></div><p>{String(item.text)}</p><small>{String(item.why)}</small></div>)}</div></Panel>
      </>}
    <footer className="air-footer"><span><Sparkles size={13} />AI-generated · Review before use</span><span>{section === 'compare' ? <Layers size={13} /> : <CheckCheck size={13} />} {String(lives ?? 0)} Lives</span></footer>
  </div>
}
