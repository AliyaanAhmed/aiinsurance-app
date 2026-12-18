import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Children, isValidElement, type ReactElement, type ReactNode, type SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: ReactNode
  disabled?: boolean
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  value?: string
  onValueChange?: (value: string) => void
  onChange?: (event: { target: { value: string } }) => void
  options?: SelectOption[]
  placeholder?: string
  disabled?: boolean
  className?: string
  contentClassName?: string
  showSelectionIndicator?: boolean
  children?: ReactNode
}

export function Select({
  value,
  onValueChange,
  onChange,
  options,
  placeholder = 'Select',
  disabled = false,
  className,
  contentClassName,
  showSelectionIndicator = true,
  children,
  'aria-label': ariaLabel,
}: SelectProps) {
  const derivedOptions =
    options ??
    Children.toArray(children)
      .filter((child): child is ReactElement<{ value?: string; children?: ReactNode; disabled?: boolean }> => isValidElement(child))
      .map((child) => ({
        value: String(child.props.value ?? ''),
        label: child.props.children,
        disabled: Boolean(child.props.disabled),
      }))

  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={(nextValue) => {
        onValueChange?.(nextValue)
        onChange?.({ target: { value: nextValue } })
      }}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          'form-field-surface flex h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm text-foreground shadow-sm outline-none ring-offset-white transition placeholder:text-[#94A3B8] focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-[#94A3B8] dark:border-white/10 dark:text-[#F1F5F9]',
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          data-codex-select-content="true"
          position="popper"
          sideOffset={8}
          className={cn(
            'z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-border-soft bg-surface p-1 shadow-[0_12px_32px_rgba(15,40,80,0.16)] ring-1 ring-primary/5 dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]',
            contentClassName,
          )}
        >
          <SelectPrimitive.Viewport className="max-h-72 p-0.5">
            {derivedOptions.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="relative flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-foreground outline-none transition-colors data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary data-[state=checked]:bg-primary/5 data-[state=checked]:font-semibold data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
              >
                {showSelectionIndicator ? <SelectPrimitive.ItemIndicator>
                  <Check className="h-3.5 w-3.5 text-primary" />
                </SelectPrimitive.ItemIndicator> : null}
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
