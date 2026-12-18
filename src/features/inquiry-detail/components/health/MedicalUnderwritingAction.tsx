import { Activity, Check, FileText, GitBranch, ShieldCheck } from 'lucide-react'
import { useContext } from 'react'
import { MedicalEditingContext } from './MedicalEditingContext'
import { at } from '../../utils/medicalWorkspace'
import type { InquiryDecisionRail } from '../InquiryWorkspacePanels'
import { Select } from '../../../../components/ui/Select'
import { Button } from '../../../../components/ui/Button'
import { getUnderwriterSubActions, underwriterActions } from '../../../../lib/inquiryUnderwriting'

type Props = Pick<Parameters<typeof InquiryDecisionRail>[0], 'action' | 'subAction' | 'editing' | 'busy' | 'onAction' | 'onSubAction' | 'onEdit' | 'onSave'>

/** Health-only presentation; option codes and save handlers come from the existing inquiry. */
export function MedicalUnderwritingAction({ action, subAction, editing, busy, onAction, onSubAction, onEdit, onSave }: Props) {
  const editor = useContext(MedicalEditingContext)
  editing = editing || Boolean(editor?.enabled)
  if (editor) {
    action = String(at(editor.values, 'record.aur_underwriter_action_status') ?? '')
    subAction = String(at(editor.values, 'record.aur_underwriter_sub_action') ?? '')
  }
  const changeAction = (value: string) => {
    if (!editing) onEdit()
    onAction(value)
    const field = editor?.bindings['record.aur_underwriter_action_status']
    const sub = editor?.bindings['record.aur_underwriter_sub_action']
    if (field) editor?.change(field, value ? Number(value) : null)
    if (sub) editor?.change(sub, null)
  }
  const changeSubAction = (value: string) => {
    if (!editing) onEdit()
    onSubAction(value)
    const field = editor?.bindings['record.aur_underwriter_sub_action']
    if (field) editor?.change(field, value ? Number(value) : null)
  }
  const status = underwriterActions.find((option) => String(option.value) === action)?.label
  return <section className="rounded-2xl border border-primary/35 bg-gradient-to-br from-primary/[0.08] via-surface to-surface p-4 shadow-sm motion-safe:animate-fade-up sm:p-5">
    <header className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white shadow-sm"><ShieldCheck aria-hidden="true" className="h-4 w-4" /></span>
        <h3 className="text-sm font-semibold">Underwriting Action</h3>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary"><span className="h-1.5 w-1.5 rounded-full bg-current" />{status ?? 'Not Recorded Yet'}</span>
    </header>
    <div className="space-y-3">
      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><Activity aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Action Status</span>
        <Select aria-label="Underwriting action status" className="h-10 cursor-pointer border-border-soft bg-surface-soft text-xs shadow-none dark:bg-surface-muted/50" value={action || 'none'} disabled={busy} onValueChange={(value) => changeAction(value === 'none' ? '' : value)} options={[{ value: 'none', label: 'Select status' }, ...underwriterActions.map((item) => ({ value: String(item.value), label: item.label }))]} />
      </label>
      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><GitBranch aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Sub Action</span>
        <Select aria-label="Underwriting sub action" className="h-10 cursor-pointer border-border-soft bg-surface-soft text-xs shadow-none dark:bg-surface-muted/50" value={subAction || 'none'} disabled={!action || busy} onValueChange={(value) => changeSubAction(value === 'none' ? '' : value)} options={[{ value: 'none', label: 'Select sub action' }, ...getUnderwriterSubActions(action).map((item) => ({ value: String(item.value), label: item.label }))]} />
      </label>
      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><FileText aria-hidden="true" className="h-3.5 w-3.5 text-primary" />Underwriter Notes</span>
        <input aria-label="Underwriter notes" readOnly placeholder="No underwriting notes recorded" className="w-full rounded-lg border border-border-soft bg-surface-soft px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground dark:bg-surface-muted/50" />
      </label>
      <Button type="button" size="sm" className="w-full rounded-lg" disabled={busy} onClick={editing ? onSave : onEdit}><Check className="h-3.5 w-3.5" />{busy ? 'Saving...' : editing ? 'Save Action' : 'Edit Action'}</Button>
    </div>
  </section>
}
