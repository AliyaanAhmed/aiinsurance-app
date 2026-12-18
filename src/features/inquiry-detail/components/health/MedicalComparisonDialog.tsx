import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Scale, X } from 'lucide-react'
import type { MedicalPlanOption } from '../../utils/medicalPlanOptions'
import { monthlyPlanPremium } from '../../utils/medicalPlanOptions'
import { array, object, money, text, type MedicalDocument } from '../../utils/medicalWorkspace'
import { plans, benefitOptions } from '../../data/medicalRatingCatalog'

export function MedicalComparisonDialog({ options, onClose, onSelect, document: doc }: { options: MedicalPlanOption[]; onClose: () => void; onSelect?: (category: string, name: string) => void; document: MedicalDocument }) {
  const [differences, setDifferences] = useState(false)
  const dialog = useRef<HTMLElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current?.focus()
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        const controls = dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input, [tabindex="0"]')
        const first = controls?.[0], last = controls?.[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', key)
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', key); previous?.focus() }
  }, [onClose])
  const quote = object(doc.customer.quote)
  const snapshot = object(quote.planSnapshot)
  const records = [...array(snapshot.generated), ...array(snapshot.finalized)]
  const details = options.map((option) => {
    const saved = records.find((item) => item.name === option.name && item.category === option.category) ?? {}
    const catalog = plans.find((item) => item.id === saved.id)
    const category = array(quote.categories).find((item) => item.letter === option.category) ?? {}
    const priced = array(object(quote.pricing).categories).find((item) => item.letter === option.category) ?? {}
    const plan = { ...catalog, ...(category.planId === saved.id ? object(priced.plan) : {}), ...object(saved.plan) }
    return { option, plan, benefits: category.planId === saved.id ? object(category.benefits) : object(saved.benefits) }
  })
  const rows: { label: string; values: string[]; group: string }[] = [
    { label: 'Line', values: options.map((p) => p.line), group: 'Core coverage' },
    ...[['Tier', 'tier'], ['Medical network', 'network'], ['Annual limit', 'aal'], ['Territorial scope', 'scope'], ['Room type', 'room'], ['Emirates covered', 'emirates'], ['OP deductible', 'opDeductible']].map(([label, key]) => ({ label, group: 'Core coverage', values: details.map(({ plan }) => { const value = (plan as Record<string, unknown>)[key]; return key === 'aal' ? money(value) : Array.isArray(value) ? value.join(', ') : text(value) }) })),
    ...benefitOptions.map((benefit) => ({ label: benefit.name, group: /maternity|dental|optical/i.test(benefit.name) ? 'Maternity & extras' : 'Outpatient & pharmacy', values: details.map(({ benefits }) => text(benefits[benefit.id])) })),
    { label: 'Annual premium', values: options.map((p) => p.premiumLabel), group: 'Pricing' },
    { label: 'Monthly equivalent', values: options.map((p) => monthlyPlanPremium(p.premium)), group: 'Pricing' },
  ].filter((row) => !differences || new Set(row.values).size > 1)
  const groups = [...new Set(rows.map((row) => row.group))]
  return createPortal(<div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-md sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="comparison-heading" className="max-h-[94vh] w-full max-w-[1500px] overflow-auto rounded-3xl border border-border-soft bg-surface shadow-2xl outline-none">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border-soft bg-surface/95 p-5 backdrop-blur sm:px-7"><div><p className="flex items-center gap-2 text-xs font-semibold text-primary"><Scale className="h-4 w-4" />{options.length} selected plans</p><h2 id="comparison-heading" className="mt-1 text-2xl font-bold">Compare Plans</h2></div><button type="button" onClick={onClose} aria-label="Close comparison" className="rounded-xl border border-border-soft p-2 hover:bg-primary/10"><X className="h-5 w-5" /></button></header>
      <div className="space-y-3 p-4 sm:p-5"><label className="flex cursor-pointer items-center gap-2 text-xs font-medium"><input type="checkbox" checked={differences} onChange={(event) => setDifferences(event.target.checked)} className="accent-primary" />Differences Only</label>
      <div className="overflow-x-auto rounded-2xl border border-border-soft"><table className="w-full min-w-[760px] border-collapse text-left"><thead><tr><th className="min-w-44 bg-surface-soft p-5 text-xs uppercase text-primary">Plan overview</th>{options.map((p) => <th key={p.key} className="min-w-[240px] border-l border-border-soft bg-primary/[0.04] p-5 align-top"><p className="text-xs uppercase text-primary">{p.provider}</p><h3 className="mt-2 text-lg font-bold">{p.name}</h3><p className="mt-1 text-xs font-normal text-muted-foreground">Category {p.category}</p><p className="mt-4 text-xl font-bold text-primary">{p.premiumLabel}</p><p className="mt-1 text-xs font-normal text-muted-foreground">{monthlyPlanPremium(p.premium)} / month</p>{onSelect ? <button type="button" onClick={() => onSelect(p.category, p.name)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white">{p.finalized ? <Check className="h-4 w-4" /> : null}{p.finalized ? 'Selected' : 'Select'} for {p.category}</button> : null}</th>)}</tr></thead><tbody>{groups.map((group) => <Group key={group} label={group} rows={rows.filter((row) => row.group === group)} count={options.length} />)}</tbody></table></div>
      </div>
    </section></div>, document.body)
}

function Group({ label, rows, count }: { label: string; rows: { label: string; values: string[] }[]; count: number }) {
  return <><tr><th colSpan={count + 1} className="border-y border-border-soft bg-primary/[0.06] px-5 py-3 text-xs uppercase tracking-wide text-primary">{label}</th></tr>{rows.map((row) => <tr key={row.label} className="border-b border-border-soft last:border-0 hover:bg-primary/[0.025]"><th scope="row" className="p-4 text-xs font-semibold">{row.label}</th>{row.values.map((value, index) => <td key={index} className="border-l border-border-soft p-4 text-sm">{value}</td>)}</tr>)}</>
}
