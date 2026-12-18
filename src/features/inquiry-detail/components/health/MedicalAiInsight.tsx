import { useId, useMemo, useState } from 'react'
import { ChevronDown, Copy, Sparkles } from 'lucide-react'
import { MedicalAiReferenceBody } from './MedicalAiReferenceBody'
import type { InquiryDetail } from '../../../../domain/app'
import { evaluationObject } from '../../../../lib/healthAiEvaluation'
import { buildBrokerAiSnapshot } from '../../utils/medicalAiSnapshot.generated'

type InsightSection = 'overview' | 'members' | 'compare' | 'pricing'
const names: Record<InsightSection, string> = { overview: 'AI Overview', members: 'AI Member Insights', compare: 'AI Plan Comparison', pricing: 'AI Pricing Insights' }
const keys: Record<InsightSection, string[]> = {
  overview: ['evaluationSummary', 'businessRuleEvaluation'],
  members: ['censusSummary'],
  compare: ['planComparison', 'comparisonSummary', 'keyDifferences'],
  pricing: ['policyPremiumBreakdown', 'memberPremiumBreakdown'],
}
function parse(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') { try { return evaluationObject(JSON.parse(value)) } catch { return {} } }
  return evaluationObject(value)
}
function label(value: string) { return value }
export function MedicalAiInsight({ inquiry, section }: { inquiry: InquiryDetail; section: InsightSection }) {
  const [expanded, setExpanded] = useState(false)
  const bodyId = useId()
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const evaluation = parse(inquiry.aiEvaluationJsonResponse)
  const customer = parse(inquiry.customerData)
  const quote = evaluationObject(customer.quote)
  const generated = useMemo(() => {
    const source = parse(inquiry.customerData)
    if (source.recordType !== 'BrokerGroupQuote' || Object.keys(parse(source.aiSnapshot)).length) return null
    try { return buildBrokerAiSnapshot(source.quote) } catch { return null }
  }, [inquiry.customerData])
  const aliases: Record<InsightSection, string[]> = { overview: ['overview', 'company', 'quoteSummary'], members: ['members', 'census', 'censusSummary'], compare: ['compare', 'comparison', 'planComparison'], pricing: ['pricing', 'pricingSummary', 'pricingSuggestions'] }
  const saved: Record<string, unknown> = {}
  if (generated?.[section]) saved[names[section]] = generated[section]
  if (section === 'overview') Object.assign(saved, evaluation)
  // Keep the complete saved values, including metadata, findings and evidence.
  for (const key of keys[section]) if (evaluation[key] !== undefined) saved[key] = evaluation[key]
  for (const root of [evaluation, customer, quote]) {
    for (const container of ['ai', 'aiSummary', 'aiSummaries', 'aiInsights', 'aiSnapshot']) {
      const data = parse(root[container])
      for (const key of aliases[section]) if (data[key] !== undefined) saved[container === 'aiSnapshot' ? names[section] : label(key)] = data[key]
      if (section === 'overview' && typeof root[container] === 'string' && !Object.keys(data).length) saved[container] = root[container]
    }
  }
  const referenceData = evaluationObject(saved[names[section]] ?? generated?.[section])
  if (section === 'overview' && !referenceData.quoteSummary && evaluation.evaluationSummary) referenceData.quoteSummary = evaluation.evaluationSummary
  const hasData = Object.keys(referenceData).length > 0
  const copy = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(referenceData, null, 2)); setCopied(true); setCopyError(false) }
    catch { setCopyError(true) }
  }
  const subtitles = { overview: ['Quote Intelligence', 'Synthesized from saved quote data, plan selections, and submission checks'], members: ['Census Intelligence', 'Demographics, dependant ratios, and category distribution from uploaded census'], compare: ['Option Matrix', 'Key differences across generated carrier options by employee category'], pricing: ['Rate Intelligence', 'Benchmark validation, premium breakdown, and cost-saving benefit levers'] }
  return <aside className="mai-shell" aria-label={names[section]}>
    <header className="mai-header"><div className="air-title"><h3><button type="button" aria-controls={bodyId} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      <Sparkles size={18} />{names[section]}<span className="air-chip">{subtitles[section][0]}</span><ChevronDown size={16} className={expanded ? 'mai-up' : ''} /></button></h3><p>{subtitles[section][1]}</p></div>
      {hasData && <button type="button" onClick={() => void copy()}><Copy size={14} />{copied ? 'Copied' : 'Copy'}</button>}
    </header>
    <div id={bodyId} hidden={!expanded} className="mai-body">
      {hasData && <MedicalAiReferenceBody section={section} data={referenceData} customer={customer} />}
      {!hasData && <p>No AI findings are available for this section.</p>}
    </div>
    {copyError && <p role="status">Could not copy the AI content.</p>}
  </aside>
}
