import type { ReactNode } from 'react'
import { Select } from '../../../components/ui/Select'
import { parsePlanDetails } from '../../../lib/planDetails'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2.5">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      {children}
    </div>
  )
}

export function ReadOnlyValue({ value }: { value: string }) {
  return (
    <div className="form-field-surface min-h-[46px] rounded-[16px] border border-border-soft px-4 py-3 text-sm font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
      {value || 'Not provided'}
    </div>
  )
}

export function ReadOnlyText({ value }: { value: string }) {
  return (
    <div className="form-field-surface min-h-28 whitespace-pre-wrap rounded-[16px] border border-border-soft px-4 py-3 text-sm leading-7 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
      {value || 'Not provided'}
    </div>
  )
}

export function PlanDetailsPreview({ value }: { value: string }) {
  const sections = parsePlanDetails(value)

  if (!sections.length) {
    return <ReadOnlyText value="No plan details captured" />
  }

  return (
    <div className="form-field-surface min-h-28 rounded-[16px] border border-border-soft px-4 py-4 text-sm text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
      <div className="space-y-5">
        {sections.map((section) => (
          <div key={section.title} className="space-y-2">
            <p className="text-xs font-semibold text-primary">
              {section.title}
            </p>
            <div className="space-y-2">
              {section.items.map((item) => (
                <p key={item} className="whitespace-pre-wrap text-sm leading-7 text-foreground/90">
                  {item}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SelectField({
  value,
  onChange,
  options,
  disabled = false,
}: {
  value: string
  onChange: (value: string) => void
  options: Array<{ id: string; name: string }> | Array<{ value: number; label: string }>
  disabled?: boolean
}) {
  return (
    <Select
      disabled={disabled}
      value={value}
      onValueChange={onChange}
      options={[
        { value: '', label: 'Select' },
        ...options.map((option) =>
          'id' in option
            ? { value: option.id, label: option.name }
            : { value: String(option.value), label: option.label },
        ),
      ]}
    >
    </Select>
  )
}

