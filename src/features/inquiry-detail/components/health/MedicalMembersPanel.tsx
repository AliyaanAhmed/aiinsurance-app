import { MedicalEditableValue } from './MedicalEditing'
import { useState, type ReactNode } from 'react'
import { FileSpreadsheet, Pencil, UsersRound } from 'lucide-react'
import type { MedicalQuoteReference } from '../../types/medicalQuote'
import { cn } from '../../../../lib/cn'
import { MetricPills } from './MedicalPanelPrimitives'

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase() || '?'
}

function memberPricing(quote: MedicalQuoteReference, name: string, id?: string): Record<string, string> {
  const memberColumn = quote.memberPricing.columns.indexOf('Member')
  const matches = memberColumn < 0 ? [] : quote.memberPricing.rows.filter((row, index) => id ? quote.memberPricing.rowKeys?.[index] === id : row[memberColumn] === name)
  // A rate is shown only for a unique member match, never by array position.
  return matches.length === 1
    ? Object.fromEntries(quote.memberPricing.columns.map((column, index) => [column, matches[0][index]]))
    : {}
}

function MembersCard({ children, className, delay }: { children: ReactNode; className?: string; delay: number }) {
  return <section style={{ animationDelay: `${delay}ms` }} className={cn('min-w-0 rounded-2xl border border-border-soft bg-surface p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-card motion-safe:animate-fade-up motion-reduce:transform-none sm:p-5', className)}>{children}</section>
}


function CensusTable({ quote, onAddMember, onEditMember }: { quote: MedicalQuoteReference; onAddMember?: () => void; onEditMember?: (index: number) => void }) {
  const columns = [...quote.censusTable.columns, 'Annual Rate']
  const nameColumn = quote.censusTable.columns.indexOf('Name')
  return <div role="region" aria-label="Member census" tabIndex={0} className="overflow-x-auto rounded-lg border border-border-soft outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
    <table className="w-full min-w-[760px] border-collapse text-left text-xs tabular-nums">
      <caption className="sr-only">Member census and annual rates</caption>
      <thead>
        <tr className="border-b border-border-soft bg-surface-soft text-[11px] text-muted-foreground dark:bg-surface-muted/70">
          {columns.map((column, index) => <th key={column} scope="col" className={cn('whitespace-nowrap px-3.5 py-2 font-medium', index === columns.length - 1 && 'text-right')}>{column}</th>)}
          {onEditMember ? <th scope="col" className="px-3 py-2">Edit</th> : null}
        </tr>
      </thead>
      <tbody className="divide-y divide-border-soft">
        {quote.censusTable.rows.map((row, rowIndex) => {
          const name = row[nameColumn] ?? ''
          const cells = [...row, memberPricing(quote, name, quote.censusTable.rowKeys?.[rowIndex]).Rate ?? 'Not provided']
          return <tr key={rowIndex} className="transition-colors hover:bg-surface-soft/80 dark:hover:bg-surface-muted/50">
            {cells.map((value, index) => <td key={columns[index]} className={cn('whitespace-nowrap px-3.5 py-2', index === 0 && 'font-semibold text-muted-foreground', index === cells.length - 1 && 'text-right font-bold')}>
              {index < row.length && quote.censusTable.cellBindings?.[rowIndex]?.[index] ? <MedicalEditableValue binding={quote.censusTable.cellBindings[rowIndex][index]} value={value}>{columns[index] === 'Name' ? <span className="flex items-center gap-2"><span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/5 text-[11px] font-bold text-primary">{initials(value)}</span><span className="font-semibold">{value}</span></span> : columns[index] === 'Category' ? <span className="rounded-full bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">{value}</span> : value}</MedicalEditableValue>
                : columns[index] === 'Name' ? <span className="flex items-center gap-2"><span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/5 text-[11px] font-bold text-primary">{initials(value)}</span><span className="font-semibold">{value}</span></span> : columns[index] === 'Category' ? <span className="rounded-full bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">{value}</span> : value}
            </td>)}
            {onEditMember ? <td className="px-3 py-2"><button type="button" aria-label={`Edit ${name || 'member'}`} onClick={() => onEditMember(rowIndex)} className="rounded-lg border border-primary/20 bg-primary/5 p-2 text-primary hover:bg-primary/15"><Pencil className="h-3.5 w-3.5" /></button></td> : null}
          </tr>
        })}
      </tbody>
    </table>
    {onAddMember ? <button type="button" onClick={onAddMember} className="m-3 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10">+ Add member</button> : null}
  </div>
}

/** Compact Members layout from medical_inquiry_members_census (2).html. */
export function MedicalMembersPanel({ quote, onDownloadCensus, onAddMember, onEditMember }: { quote: MedicalQuoteReference; onDownloadCensus?: () => Promise<void>; onAddMember?: () => void; onEditMember?: (index: number) => void }) {
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const download = async () => {
    if (!onDownloadCensus || downloading) return
    setDownloading(true)
    setDownloadError('')
    try { await onDownloadCensus() }
    catch (cause) { setDownloadError(cause instanceof Error ? cause.message : 'Could not download the saved census. Please retry.') }
    finally { setDownloading(false) }
  }
  const census = Object.fromEntries(quote.census)
  const stats = quote.census.filter(([label]) => label !== 'Census File' && label !== 'File Size')


  return <div className="min-w-0 space-y-4">
    <MembersCard delay={30}>
      <header className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary"><UsersRound aria-hidden="true" className="h-4 w-4" /></span>
          <div><h3 className="text-sm font-semibold leading-tight">Member Census</h3><p className="text-[11px] text-muted-foreground">{quote.censusSummary}</p></div>
        </div>
        <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-border-soft bg-surface-soft px-3 py-1 text-xs dark:bg-surface-muted/50">
          <FileSpreadsheet aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />{onDownloadCensus ? <button type="button" aria-label={`Download ${census['Census File'] === 'Not provided' ? 'saved census CSV' : census['Census File']}`} aria-busy={downloading} disabled={downloading} onClick={() => void download()} className="break-all rounded font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50">{downloading ? 'Downloading…' : census['Census File'] === 'Not provided' ? 'Download census.csv' : census['Census File']}</button> : <span className="break-all font-semibold">{census['Census File'] ?? 'Not provided'}</span>}<span className="text-muted-foreground">· {census['File Size'] ?? 'Not provided'}</span>
        </div>
      </header>
      {downloadError ? <p role="alert" className="mb-3 text-xs text-danger">{downloadError}</p> : null}
      <div className="mb-3.5"><MetricPills fields={stats} /></div>
      <CensusTable quote={quote} onAddMember={onAddMember} onEditMember={onEditMember} />
    </MembersCard>
  </div>
}
