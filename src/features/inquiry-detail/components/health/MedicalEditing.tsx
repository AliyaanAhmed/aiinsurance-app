import { useContext, type ReactNode } from 'react'
import { MedicalEditingContext } from './MedicalEditingContext'
import { Select } from '../../../../components/ui/Select'

export function MedicalEditableValue({ binding, value, children }: { binding?: string; value: string; children?: ReactNode }) {
  const editor = useContext(MedicalEditingContext)
  const field = binding ? editor?.bindings[binding] : undefined
  const raw = binding?.split('.').reduce<unknown>((node, key) => node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined, editor?.values)
  if (!editor?.enabled || !field) return <>{field?.choices?.find((choice) => choice.value === String(raw))?.label ?? children ?? value}</>
  const props = { 'aria-label': field.label, className: 'block w-full min-w-[70px] rounded-none border-0 bg-transparent p-0 text-[13px] text-foreground shadow-none outline-none focus:outline-none focus:ring-0', value: raw === undefined || raw === null ? (field.type === 'text' && value !== 'Not provided' ? value : '') : String(raw), onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => editor.change(field, field.type === 'number' && event.target.value !== '' ? Number(event.target.value) : field.type === 'boolean' ? event.target.value === 'true' : event.target.value) }
  const choices = field.choices ?? field.options?.map((option) => ({ value: option, label: option }))
  if (field.type === 'boolean') return <Select aria-label={field.label} value={raw === undefined || raw === null ? 'unselected' : String(raw)} onValueChange={(next) => editor.change(field, next === 'true')} options={[{ value: 'unselected', label: 'Select' }, { value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }]} className="h-8 min-h-0 rounded-none border-0 bg-transparent p-0 text-[13px] font-semibold shadow-none focus:ring-0 dark:border-0" contentClassName="rounded-xl border-primary/15 bg-surface-soft/95 backdrop-blur-md" />
  if (choices) {
    const available = raw !== undefined && raw !== '' && !choices.some((choice) => choice.value === String(raw)) ? [{ value: String(raw), label: String(raw) }, ...choices] : choices
    return <Select aria-label={field.label} value={raw === undefined || raw === '' ? 'unselected' : String(raw)} onValueChange={(next) => editor.change(field, field.type === 'number' ? Number(next) : next)} options={[{ value: 'unselected', label: 'Select' }, ...available]} className="h-8 min-h-0 rounded-none border-0 bg-transparent p-0 text-[13px] font-semibold shadow-none focus:ring-0 dark:border-0" contentClassName="rounded-xl border-primary/15 bg-surface-soft/95 backdrop-blur-md" />
  }
  if (/notes|details|address/i.test(field.label)) return <textarea {...props} rows={2} className={`${props.className} resize-none`} />
  return <input {...props} type={field.type === 'number' ? 'number' : /email/i.test(field.label) ? 'email' : 'text'} step="any" min={field.type === 'number' ? 0 : undefined} />
}
