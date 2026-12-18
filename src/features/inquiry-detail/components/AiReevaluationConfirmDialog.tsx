import { createPortal } from 'react-dom'
import { Sparkles, X } from 'lucide-react'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'

export function AiReevaluationConfirmDialog({
  onClose,
  onConfirm,
  onReject,
}: {
  onClose: () => void
  onConfirm: () => void
  onReject: () => void
}) {
  return createPortal(
    <div
      className="fixed inset-0 z-[80] !mt-0 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <Card
        variant="premium"
        className="relative w-full max-w-[520px] overflow-hidden rounded-[28px] border border-[#E9D5FF] bg-white p-0 shadow-[0_34px_90px_rgba(15,23,42,0.28)] dark:border-white/10 dark:bg-[#1E293B]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative overflow-hidden border-b border-[#E9D5FF] bg-gradient-to-br from-[#FDF7FF] via-white to-white px-6 py-5 dark:border-white/10 dark:from-[#2A123D] dark:via-[#231735] dark:to-[#1E293B]">
          <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#A855F7]/14 blur-2xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#A855F7] text-white shadow-[0_16px_34px_rgba(168,85,247,0.26)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#A855F7] dark:text-[#E9D5FF]">
                  AI Extraction
                </p>
                <h3 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-foreground">
                  Re-evaluate AI Extraction?
                </h3>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-2xl bg-white/80 text-muted-foreground hover:bg-[#F5E8FF] hover:text-[#A855F7] dark:bg-white/10 dark:hover:bg-white/15"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm font-normal leading-7 text-foreground">
            Please confirm if you want re-evaluate AI Extraction. This will override existing data.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-border-soft bg-surface-soft/70 px-6 py-4 sm:flex-row sm:justify-end dark:border-white/10 dark:bg-white/5">
          <Button
            type="button"
            variant="secondary"
            className="rounded-2xl bg-white dark:bg-[#1E293B]"
            onClick={onReject}
          >
            Reject
          </Button>
          <Button
            type="button"
            variant="ai"
            className="rounded-2xl bg-[#A855F7] text-white shadow-[0_14px_30px_rgba(168,85,247,0.22)] hover:bg-[#9333EA]"
            onClick={onConfirm}
          >
            <Sparkles className="h-4 w-4" />
            Confirm
          </Button>
        </div>
      </Card>
    </div>,
    document.body,
  )
}
