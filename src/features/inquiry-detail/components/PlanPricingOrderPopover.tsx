import { useEffect, useRef, useState } from 'react'
import { List, LoaderCircle } from 'lucide-react'
import type { PlanPricingOrderItem } from '../../../services/adminCatalogService'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { formatCurrency } from '../../../lib/formatters'

export function PlanPricingOrderPopover({
  items,
  loading,
  planName,
  canApply,
  applying,
  onApply,
}: {
  items: PlanPricingOrderItem[]
  loading: boolean
  planName?: string
  canApply: boolean
  applying: boolean
  onApply: () => void
}) {
  const [open, setOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const orderedItems = [...items].sort((a, b) => a.order - b.order)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (popoverRef.current?.contains(event.target as Node)) return
      setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  return (
    <div ref={popoverRef} className="relative inline-flex">
      <button
        type="button"
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full border transition ${
          open
            ? 'border-primary/30 bg-primary text-white'
            : 'border-border-soft bg-white text-primary hover:border-primary/25 hover:bg-primary/5 dark:bg-surface'
        }`}
        aria-label="View plan pricing order"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <List className="h-3.5 w-3.5" />
      </button>
      {open ? (
      <div className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-[360px]">
        <div className="overflow-hidden rounded-[22px] border border-border-soft bg-white shadow-[0_22px_50px_rgba(15,23,42,0.16)] dark:bg-[#1E293B]">
          <div className="border-b border-border-soft bg-surface-soft/80 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <List className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">Rating Order</p>
                  <p className="truncate text-xs text-muted-foreground">{planName || 'Selected plan'} · inquiry actions</p>
                </div>
              </div>
              {canApply ? (
                <Button type="button" size="sm" className="shrink-0 rounded-full" disabled={applying} onClick={onApply}>
                  {applying ? 'Applying...' : 'Apply'}
                </Button>
              ) : orderedItems.length ? (
                <Badge variant="approved">Applied</Badge>
              ) : null}
            </div>
          </div>
          <div className="max-h-[300px] overflow-y-auto p-3 scrollbar-sleek">
            {loading ? (
              <div className="flex items-center gap-2 rounded-[18px] border border-border-soft bg-surface-soft px-3 py-4 text-sm text-muted-foreground">
                <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
                Loading pricing sequence...
              </div>
            ) : orderedItems.length ? (
              <div className="space-y-2.5">
                {orderedItems.map((item, index) => (
                  <div
                    key={item.key}
                    className="rounded-[18px] border border-border-soft bg-white px-3 py-3 transition group-hover/card:border-primary/20 dark:bg-surface"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-white">
                        #{index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-semibold leading-5">{item.consequenceName}</p>
                        <p className="mt-1 truncate text-xs text-muted-foreground">{item.businessRuleName}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <Badge variant="review">{item.action}</Badge>
                          <span className="rounded-full border border-primary/15 bg-primary/5 px-2.5 py-1 text-[11px] font-bold text-primary">
                            {item.actionValue === '751820002'
                              ? formatCurrency(item.addAmount ?? 0)
                              : item.actionValue === '751820003'
                                ? `${item.multiplyValue ?? 0}x`
                                : 'Rating'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[18px] border border-dashed border-border-soft bg-surface-soft px-3 py-5 text-center">
                <p className="text-sm font-semibold">No pricing order configured</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Rating consequences will appear here when they are available in the Actions tab for this inquiry.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      ) : null}
    </div>
  )
}
