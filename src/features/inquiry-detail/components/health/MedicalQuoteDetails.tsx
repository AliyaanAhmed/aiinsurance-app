import { useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import { ArrowRight, CalendarDays, ClipboardList, HeartPulse, Scale, UsersRound, Wallet, Pencil, Save, X, type LucideIcon } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/Tabs'
import type { InquiryDetail } from '../../../../domain/app'
import type { InquiryEditorOptions } from '../../types/workspace'
import { MedicalQuoteFields } from './MedicalQuotePrimitives'
import { MedicalMembersPanel } from './MedicalMembersPanel'
import { MedicalPlanBenefitsPanel } from './MedicalPlanBenefitsPanel'
import { MedicalComparePlansPanel } from './MedicalComparePlansPanel'
import { MedicalPricingPanel } from './MedicalPricingPanel'
import { MedicalOverviewPanel } from './MedicalOverviewPanel'
import { MedicalEditingContext } from './MedicalEditingContext'
import { at, buildMedicalWorkspace, medicalDocument, put, type MedicalDocument, type MedicalBinding, type MedicalSection } from '../../utils/medicalWorkspace'
import { recalculateMedical, synchronizeMedicalMirrors } from '../../utils/medicalRecalculation'
import { getMedicalCensusDownload, saveMedicalInquiry, type MedicalChange } from '../../../../services/medicalInquiryService'
import { plans } from '../../data/medicalRatingCatalog'
import { Select } from '../../../../components/ui/Select'
import './medical-ai.css'
import { MedicalAiInsight } from './MedicalAiInsight'

const sections: ReadonlyArray<readonly [value: string, label: string, icon: LucideIcon]> = [
  ['overview', 'Overview', ClipboardList], ['members', 'Members', UsersRound],
  ['benefits', 'Plan & Benefits', HeartPulse], ['compare', 'Compare Plans', Scale],
  ['pricing', 'Pricing', Wallet],
]

export interface MedicalEditorHandle { saveAll: (extra?: MedicalChange[]) => Promise<void>; cancel: () => void }
type Draft = { binding: MedicalBinding; value: unknown }

export function MedicalQuoteDetails({ inquiry, underwriting, editing, options, onSaved, editorRef, actionChanges = [], onResetActions }: {
  inquiry: InquiryDetail; underwriting: ReactNode; editing: boolean; options: InquiryEditorOptions
  onResetActions?: () => void
  actionChanges?: MedicalChange[]
  onSaved: (next: MedicalDocument) => void; editorRef: Ref<MedicalEditorHandle>
}) {
  let initial: MedicalDocument
  try { initial = medicalDocument(inquiry) } catch (cause) { return <p role="alert" className="rounded-xl border border-danger/30 p-4 text-sm text-danger">{cause instanceof Error ? cause.message : 'Unable to read customer data.'}</p> }
  return <MedicalQuoteEditor key={inquiry.id} inquiry={inquiry} initial={initial} underwriting={underwriting} editing={editing} options={options} onSaved={onSaved} editorRef={editorRef} actionChanges={actionChanges} onResetActions={onResetActions} />
}

function MedicalQuoteEditor({ inquiry, initial, underwriting, editing, options, onSaved, editorRef, actionChanges, onResetActions }: {
  inquiry: InquiryDetail; initial: MedicalDocument; underwriting: ReactNode; editing: boolean; options: InquiryEditorOptions
  onResetActions?: () => void
  actionChanges: MedicalChange[]
  onSaved: (next: MedicalDocument) => void; editorRef: Ref<MedicalEditorHandle>
}) {
  const [baseline, setBaseline] = useState(initial)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [section, setSection] = useState('overview')
  const [localEditing, setLocalEditing] = useState<string[]>([])
  const [memberIndex, setMemberIndex] = useState(0)
  const [categoryIndex, setCategoryIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!busy && !Object.keys(drafts).length) setBaseline(initial)
  }, [initial, busy, drafts])
  const preview = useMemo(() => {
    const doc = structuredClone(baseline)
    Object.entries(drafts).forEach(([key, draft]) => put(doc, key, draft.value))
    const keys = Object.keys(drafts)
    let problem = ''
    try { synchronizeMedicalMirrors(doc, keys); recalculateMedical(doc, keys) }
    catch (cause) { problem = cause instanceof Error ? cause.message : 'Pricing could not be recalculated.' }
    return { doc, problem }
  }, [baseline, drafts])
  const { quote, bindings, group } = buildMedicalWorkspace(inquiry, preview.doc, memberIndex, categoryIndex)
  const typeBinding = bindings['record.aur_inquiry_type'], statusBinding = bindings['record.statuscode']
  if (typeBinding) { typeBinding.type = 'number'; typeBinding.choices = options.inquiryTypes.map((o) => ({ value: String(o.value), label: o.label })) }
  if (statusBinding) { statusBinding.type = 'number'; statusBinding.choices = options.inquiryStatuses.map((o) => ({ value: String(o.value), label: o.label })) }
  const change = (binding: MedicalBinding, value: unknown) => {
    setMessage(''); setError('')
    setDrafts((current) => {
      const next = { ...current }
      if (JSON.stringify(at(baseline, binding.key) ?? '') === JSON.stringify(value)) delete next[binding.key]
      else next[binding.key] = { binding: { ...binding, section: section as MedicalSection }, value }
      return next
    })
  }
  const cancel = (scope?: string) => {
    if (!scope || scope === 'overview') onResetActions?.()
    setDrafts((current) => Object.fromEntries(Object.entries(current).filter(([, draft]) => scope && draft.binding.section !== scope)))
    setLocalEditing((current) => scope ? current.filter((key) => key !== scope) : [])
    setError(''); setMessage('')
  }
  const save = async (scope?: string, extra: MedicalChange[] = []) => {
    if (busy) throw new Error('A save is already in progress.')
    const selected = Object.entries(drafts).filter(([, draft]) => !scope || draft.binding.section === scope)
    const changes = [...new Map([
      ...(!scope || scope === 'overview' ? actionChanges : []), ...extra,
      ...selected.map(([key, draft]) => ({ key, value: draft.value })),
    ].map((item) => [item.key, item])).values()]
    setBusy(true); setError(''); setMessage('')
    try {
      const next = await saveMedicalInquiry(inquiry.id, baseline, changes)
      setBaseline(next)
      setDrafts((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !selected.some(([saved]) => saved === key))))
      setLocalEditing((current) => scope ? current.filter((key) => key !== scope) : [])
      onSaved(next)
      setMessage(changes.length ? 'Changes saved.' : 'No changes to save.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save changes.')
      throw cause
    } finally { setBusy(false) }
  }
  useImperativeHandle(editorRef, () => ({ saveAll: (extra) => save(undefined, extra), cancel: () => cancel() }))
  const activeEditing = editing || localEditing.includes(section)
  useEffect(() => {
    if (!activeEditing) return
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const timer = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>('input:not([readonly]), textarea:not([readonly]), select')?.focus({ preventScroll: true }), 300)
    return () => window.clearTimeout(timer)
  }, [activeEditing, section])
  const selector = 'h-8 min-h-0 w-auto min-w-[160px] rounded-lg border-border-soft bg-surface-soft px-3 py-1 text-xs text-foreground shadow-none hover:border-primary/35 focus:border-primary focus:ring-2 focus:ring-primary/10'
  const downloadCensus = async () => {
    const file = await getMedicalCensusDownload(inquiry.id)
    const url = URL.createObjectURL(new Blob([file.content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = file.filename
    try {
      document.body.appendChild(link)
      link.click()
    } finally {
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }
  const button = 'inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-surface px-3 py-1.5 text-xs font-semibold text-primary disabled:opacity-50'
  return <MedicalEditingContext.Provider value={{ enabled: activeEditing, bindings, values: preview.doc, change }}>
    <div ref={panelRef} className="min-w-0 scroll-mt-6 space-y-4">
      <Tabs value={section} onValueChange={setSection}>
        <TabsList aria-label="Medical quote details" className="flex-nowrap overflow-x-auto rounded-none border-x-0 border-t-0 bg-transparent">
          {sections.map(([value, label, Icon]) => <TabsTrigger key={value} value={value} icon={Icon} className="min-w-[140px] flex-1 basis-0 rounded-none border-b-2 border-transparent px-3.5 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary">{value === 'members' ? `${label} · ${quote.censusTable.rows.length}` : label}</TabsTrigger>)}
        </TabsList>
        <div className="mt-5">{section !== "benefits" && <div className="mb-4"><MedicalAiInsight key={section} inquiry={inquiry} section={section as "overview" | "members" | "compare" | "pricing"} /></div>}
        <div className="min-w-0"><div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {['benefits', 'pricing'].includes(section) && quote.categoryChoices?.length ? <label className="flex items-center gap-2 text-xs text-muted-foreground">Category <Select aria-label="Select category" value={String(categoryIndex)} onValueChange={(value) => setCategoryIndex(Number(value))} className={selector} contentClassName="rounded-xl border-primary/15 bg-surface-soft/95 backdrop-blur-md" options={quote.categoryChoices.map((category, index) => ({ value: String(index), label: category }))} /></label> : null}
            {Object.keys(drafts).length ? <span className="text-xs text-muted-foreground">{Object.keys(drafts).length} unsaved fields</span> : null}
          </div>
          <div className="flex gap-2">
            {activeEditing ? <><button type="button" disabled={busy} className={button} onClick={() => cancel(section)}><X className="h-3.5 w-3.5" />Reset Tab</button><button type="button" disabled={busy} className={button} onClick={() => void save(section).catch(() => {})}><Save className="h-3.5 w-3.5" />{busy ? 'Saving…' : 'Save Tab'}</button></> : <button type="button" disabled={busy} className={button} onClick={() => setLocalEditing((current) => [...current, section])}><Pencil className="h-3.5 w-3.5" />Edit {sections.find(([key]) => key === section)?.[1]}</button>}
          </div>
        </div>
        {!group ? <p className="mt-3 text-xs text-muted-foreground">This inquiry has no saved broker group medical data. Available inquiry and linked record fields are shown below.</p> : null}
        {error || preview.problem ? <p role="alert" className="mt-3 text-sm text-danger">{error || preview.problem}</p> : null}
        {message ? <p role="status" className="mt-3 text-sm text-success">{message}</p> : null}
        <div aria-busy={busy} className={activeEditing ? 'min-w-0 rounded-2xl border border-primary/25 bg-primary/[0.025] p-2 transition-colors sm:p-3' : 'min-w-0 transition-colors'}>
          <TabsContent value="overview" className="mt-5 outline-none"><MedicalOverviewPanel quote={quote} underwriting={underwriting} onMembers={() => setSection('members')} onBenefits={() => setSection('benefits')} onPricing={() => setSection('pricing')} /></TabsContent>
          <TabsContent value="members" className="mt-5 outline-none"><MedicalMembersPanel quote={quote} onEditMember={group ? (index) => { setMemberIndex(index); setLocalEditing((current) => current.includes("members") ? current : [...current, "members"]); window.setTimeout(() => { const row = panelRef.current?.querySelectorAll("tbody tr")[index]; row?.scrollIntoView({ behavior: "smooth", block: "center" }); row?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }) }, 100) } : undefined} onDownloadCensus={downloadCensus} onAddMember={() => {
            if (!group) return
            setLocalEditing((current) => current.includes('members') ? current : [...current, 'members'])
            const index = quote.censusTable.rows.length
            const legacyMembers = !Array.isArray(at(preview.doc, 'customer.quote.census')) && index > 0
            const base = `${legacyMembers ? 'customer.members' : 'customer.quote.census'}.${index}`
            const member = { id: `member-${Date.now()}`, employeeNo: '', name: '', relation: 'Employee', dob: '', gender: 'Male', marital: 'Single', nationality: '', visaEmirate: '', category: quote.categoryChoices?.[0] ?? 'A', memberType: 'HSB' }
            change({ key: base, label: 'New member', section: 'members', type: 'text' }, legacyMembers ? { ...member, fullName: '', relationship: 'Employee', dateOfBirth: '' } : member)
            setMemberIndex(index)
          }} /></TabsContent>
          <TabsContent value="benefits" className="mt-5 outline-none"><MedicalPlanBenefitsPanel quote={quote} onCompare={() => setSection('compare')} /></TabsContent>
          <TabsContent value="compare" className="mt-5 outline-none"><MedicalComparePlansPanel quote={quote} document={preview.doc} onSelectPlan={activeEditing && group ? (category, name) => {
            const index = quote.categoryChoices?.indexOf(category) ?? -1
            const plan = plans.find((p) => p.name === name)
            if (index < 0 || !plan) { setError('This option has no supported medical category and catalogue plan mapping.'); return }
            const key = `customer.quote.categories.${index}.planId`
            change({ key, label: 'Selected Plan', section: 'compare', type: 'text' }, plan.id)
          } : undefined} /></TabsContent>
          <TabsContent value="pricing" className="mt-5 outline-none"><MedicalPricingPanel quote={quote} /></TabsContent>
        </div>
        </div></div>
      </Tabs>
    </div>
  </MedicalEditingContext.Provider>
}

export function MedicalQuoteHeaderDetails({ inquiry }: { inquiry: InquiryDetail }) {
  let quote
  try { quote = buildMedicalWorkspace(inquiry, medicalDocument(inquiry)).quote } catch { return null }
  return <details className="group mt-4 border-t border-border-soft pt-4">
    <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-lg text-xs font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/30"><CalendarDays className="h-4 w-4" />Quote details<span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px]">{quote.status}</span><ArrowRight className="h-3.5 w-3.5 transition group-open:rotate-90" /></summary>
    <div className="mt-4 rounded-xl bg-surface-soft p-4"><MedicalQuoteFields fields={quote.hero} columns={4} /></div>
  </details>
}

