import { Card } from '../../../components/ui/Card'

export function InquiryWorkspaceSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-9 w-36 rounded-full bg-surface-soft" />
      <section className="rounded-[28px] border border-border-soft bg-surface px-6 py-6 shadow-soft">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="h-7 w-24 rounded-full bg-surface-soft" />
              <div className="h-7 w-28 rounded-full bg-surface-soft" />
              <div className="h-7 w-24 rounded-full bg-surface-soft" />
            </div>
            <div className="space-y-3">
              <div className="h-4 w-40 rounded-full bg-surface-soft" />
              <div className="h-10 w-[420px] max-w-full rounded-2xl bg-surface-soft" />
              <div className="h-4 w-72 rounded-full bg-surface-soft" />
            </div>
          </div>
          <div className="space-y-4 lg:min-w-[320px]">
            <div className="rounded-[22px] border border-border-soft bg-surface-soft p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="h-4 w-36 rounded-full bg-surface-muted" />
                  <div className="h-10 w-24 rounded-2xl bg-surface-muted" />
                  <div className="h-4 w-52 rounded-full bg-surface-muted" />
                </div>
                <div className="h-16 w-16 rounded-full bg-surface-muted" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <div className="h-10 w-28 rounded-full bg-surface-soft" />
              <div className="h-10 w-24 rounded-full bg-surface-soft" />
              <div className="h-10 w-28 rounded-full bg-surface-soft" />
              <div className="h-10 w-32 rounded-full bg-surface-soft" />
            </div>
          </div>
        </div>
      </section>
      <div className="h-12 w-full max-w-[760px] rounded-full bg-surface-soft" />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-[24px] border border-border-soft bg-surface p-6">
            <div className="h-5 w-32 rounded-full bg-surface-soft" />
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-3 w-24 rounded-full bg-surface-soft" />
                  <div className="h-11 rounded-xl bg-surface-soft" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[24px] border border-border-soft bg-surface p-6">
            <div className="h-5 w-24 rounded-full bg-surface-soft" />
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-3 w-20 rounded-full bg-surface-soft" />
                  <div className="h-11 rounded-xl bg-surface-soft" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-[24px] border border-border-soft bg-surface p-6">
          <div className="h-5 w-48 rounded-full bg-surface-soft" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rounded-[22px] border border-border-soft bg-surface-soft p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="h-4 w-24 rounded-full bg-surface-muted" />
                    <div className="h-5 w-48 rounded-full bg-surface-muted" />
                    <div className="h-4 w-44 rounded-full bg-surface-muted" />
                  </div>
                  <div className="h-9 w-9 rounded-full bg-surface-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function InlineSectionLoading({ title, description }: { title: string; description: string }) {
  return (
    <Card className="border border-border-soft bg-surface-soft/70">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="grid gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-[20px] border border-border-soft bg-white/80 px-4 py-4 dark:bg-slate-950/55">
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-40 rounded-full bg-surface-soft" />
                <div className="h-3 w-28 rounded-full bg-surface-soft" />
                <div className="h-16 rounded-[16px] bg-surface-soft" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
