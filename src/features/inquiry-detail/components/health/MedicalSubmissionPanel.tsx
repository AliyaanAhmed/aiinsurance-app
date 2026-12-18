import { useEffect, useId, useState } from 'react'
import { Braces, Check, ChevronDown, ClipboardCheck, Clock, Copy, FileCheck2, Fingerprint, HeartPulse, MapPin, ShieldCheck } from 'lucide-react'
import type { MedicalQuoteReference, QuoteFields } from '../../types/medicalQuote'
import { cn } from '../../../../lib/cn'
import { PanelCard, PanelFields } from './MedicalPanelPrimitives'

const labelNames: Readonly<Record<string, string>> = {
  'Previously insured': 'Previously Insured', 'Previous insurer': 'Previous Insurer',
  'Previous policy end': 'Previous Policy End', 'Sales agent': 'Sales Agent',
  'Record type': 'Record Type', 'Product group': 'Product Group',
  'Inquiry type code': 'Inquiry Type Code', 'TPA network code': 'TPA Network Code',
  'Dataverse network adjustment': 'Dataverse Network Adjustment',
}

function missing(value: string) {
  return !value.trim() || /^(not provided|none)$/i.test(value.trim())
}

function CopyValue({ value, label, quote = false }: { value: string; label: string; quote?: boolean }) {
  const [result, setResult] = useState<'idle' | 'copied' | 'error'>('idle')
  useEffect(() => {
    if (result !== 'copied') return
    const timer = window.setTimeout(() => setResult('idle'), 2000)
    return () => window.clearTimeout(timer)
  }, [result])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setResult('copied')
    } catch {
      setResult('error')
    }
  }
  return <span className="inline-flex flex-col items-end">
    <button type="button" disabled={missing(value)} aria-label={`Copy ${label}`} onClick={() => void copy()} className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50">
      {result === 'copied' ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <Copy aria-hidden="true" className="h-3.5 w-3.5" />}
      {result === 'copied' ? 'Copied' : quote ? 'Copy Quote ID' : 'Copy'}
    </button>
    <span role="status" className={result === 'error' ? 'mt-1 text-[11px] text-danger' : 'sr-only'}>{result === 'error' ? 'Could not copy. Select the ID and copy it manually.' : result === 'copied' ? `${label} copied.` : ''}</span>
  </span>
}

function DisclosureButton({ open, onToggle, controls, label, count }: { open: boolean; onToggle: () => void; controls: string; label: string; count: number }) {
  return <button type="button" aria-expanded={open} aria-controls={controls} onClick={onToggle} className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-surface-soft px-2.5 py-1 text-[11px] font-semibold text-primary transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:bg-surface-muted/50">
    {open ? 'Hide' : 'Show'} {label} ({count})<ChevronDown aria-hidden="true" className={cn('h-3.5 w-3.5 transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
  </button>
}

const groupHeading = 'mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'

/** Submission details; bound business fields are editable, system identifiers stay read-only. */
export function MedicalSubmissionPanel({ quote }: { quote: MedicalQuoteReference }) {
  const [emptyOpen, setEmptyOpen] = useState(false)
  const [idsOpen, setIdsOpen] = useState(false)
  const emptyId = useId()
  const idsId = useId()
  const submission = Object.fromEntries(quote.submission)
  const identifiers = Object.fromEntries(quote.identifiers)
  const get = (key: string) => {
    const value = submission[key] ?? identifiers[key] ?? 'Not Provided'
    return value === 'submitted' ? 'Submitted' : /^not provided$/i.test(value) ? 'Not Provided' : value
  }
  const fields = (keys: readonly string[]): QuoteFields => keys.map((key) => [labelNames[key] ?? key, get(key), quote.submission.find(([label]) => label === key)?.[2]])
  const optional = ['Previous insurer', 'Previous policy end', 'Sales agent', 'Notes']
  const empty = optional.filter((key) => missing(get(key)))
  const filled = optional.filter((key) => !missing(get(key)))
  const uuidFields = ['Product ID', 'Plan ID', 'Dataverse ID']
  const accepted = get('Declaration accepted').toLowerCase() === 'yes'
  return <div className="min-w-0 space-y-4">
    <PanelCard delay={30} className="border-primary/20 bg-primary/5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-primary"><FileCheck2 aria-hidden="true" className="h-3.5 w-3.5" />Quote Submission</span>
            <span className="rounded-full border border-primary/20 bg-surface px-2.5 py-0.5 tabular-nums text-primary">Step {get('Step')}</span>
            <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-success">{get('Status')}</span>
          </div>
          <h3 className="break-words text-xl font-bold tracking-tight tabular-nums text-primary">{get('Quote ID')}</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><HeartPulse aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Line: <strong className="text-foreground">{get('Lines')}</strong></span>
            <span className="inline-flex items-center gap-1.5"><MapPin aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Emirate: <strong className="text-foreground">{get('Emirate')}</strong></span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Declaration: <strong className="text-foreground">{accepted ? 'Accepted' : get('Declaration accepted')}</strong></span>
            <span className="inline-flex items-center gap-1.5 tabular-nums"><Clock aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Generated: <strong className="text-foreground">{get('Generated')}</strong></span>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-1 md:flex-col md:items-end"><p className="text-[11px] font-medium text-primary">Sequence</p><p className="text-xl font-bold tabular-nums text-primary">#{get('Sequence')}</p><CopyValue value={get('Quote ID')} label="Quote ID" quote /></div>
      </div>
    </PanelCard>

    <div className="grid items-start gap-4 lg:grid-cols-12">
      <PanelCard title="Submission Details" icon={ClipboardCheck} delay={90} className="lg:col-span-7" action={<span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', accepted ? 'bg-success/10 text-success' : 'bg-surface-muted text-muted-foreground')}>{accepted ? 'Declaration Accepted' : 'Declaration Not Accepted'}</span>}>
        <section className="mb-4"><h4 className={groupHeading}>Workflow & Coverage</h4><PanelFields fields={fields(['Quote ID', 'Status', 'Step', 'Sequence', 'Lines', 'Emirate', 'Declaration accepted'])} /></section>
        <section className="mb-4"><h4 className={groupHeading}>Timestamps (UTC)</h4><PanelFields fields={fields(['Created', 'Updated', 'Generated'])} className="sm:grid-cols-3 [&_dd]:text-xs" /></section>
        <section>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h4 className={cn(groupHeading, 'mb-0')}>Prior Coverage & Supporting Info</h4>{empty.length ? <DisclosureButton open={emptyOpen} onToggle={() => setEmptyOpen(!emptyOpen)} controls={emptyId} label="Empty Fields" count={empty.length} /> : null}</div>
          <PanelFields fields={fields(['Previously insured', 'Attachments', ...filled])} />
          <div id={emptyId} hidden={!emptyOpen} className="mt-3 border-t border-border-soft pt-3"><PanelFields fields={fields(empty)} /></div>
        </section>
      </PanelCard>

      <PanelCard title="Record Identifiers" icon={Braces} delay={150} className="h-fit self-start lg:col-span-5" action={<span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">Schema v{get('Schema version')}</span>}>
        <section className="mb-4"><h4 className={groupHeading}>Schema & Network Codes</h4><PanelFields fields={fields(['Record type', 'Product group', 'Inquiry type code', 'TPA network code', 'Dataverse network adjustment'])} spanLabels={['Dataverse Network Adjustment']} /></section>
        <section>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h4 className={cn(groupHeading, 'mb-0')}>System UUIDs</h4><DisclosureButton open={idsOpen} onToggle={() => setIdsOpen(!idsOpen)} controls={idsId} label="System UUIDs" count={uuidFields.length} /></div>
          <dl id={idsId} hidden={!idsOpen} className="space-y-3 pt-1">{uuidFields.map((label) => <div key={label}>
            <div className="mb-1 flex items-center justify-between gap-2"><dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><Fingerprint aria-hidden="true" className="h-3.5 w-3.5 text-primary" />{label}</dt><CopyValue value={get(label)} label={label} /></div>
            <dd className="break-all rounded-lg border border-border-soft bg-surface-soft px-3.5 py-2 font-mono text-xs dark:bg-surface-muted/50">{get(label)}</dd>
          </div>)}</dl>
        </section>
      </PanelCard>
    </div>
  </div>
}
