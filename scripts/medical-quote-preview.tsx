// Development-only visual harness. Not imported by the production application.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../src/components/ui/Tabs'
import { medicalQuoteSample as quote } from '../src/features/inquiry-detail/data/medicalQuote.sample'
import { MedicalOverviewPanel } from '../src/features/inquiry-detail/components/health/MedicalOverviewPanel'
import { MedicalMembersPanel } from '../src/features/inquiry-detail/components/health/MedicalMembersPanel'
import { MedicalPlanBenefitsPanel } from '../src/features/inquiry-detail/components/health/MedicalPlanBenefitsPanel'
import { MedicalComparePlansPanel } from '../src/features/inquiry-detail/components/health/MedicalComparePlansPanel'
import { MedicalPricingPanel } from '../src/features/inquiry-detail/components/health/MedicalPricingPanel'
import { MedicalSubmissionPanel } from '../src/features/inquiry-detail/components/health/MedicalSubmissionPanel'
import { Button } from '../src/components/ui/Button'
import { MedicalUnderwritingAction } from '../src/features/inquiry-detail/components/health/MedicalUnderwritingAction'
import '../src/styles/globals.css'

export function Preview() {
  const [dark, setDark] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [section, setSection] = useState('overview')
  const [action, setAction] = useState('')
  const [subAction, setSubAction] = useState('')
  const inner = new URLSearchParams(location.search).has('inner')
  const content = <main className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6">
    <section className="rounded-2xl border border-border-soft bg-surface p-6">
      <p className="text-xs text-primary">INQ-1321 · New · Inquiry Created</p>
      <h1 className="mt-3 text-[23px] font-semibold">Group medical quote - Clements and Booker Trading</h1>
      <p className="mt-2 text-sm text-muted-foreground">Health Insurance · Advantage Silver</p>

    </section>
    <Tabs value={section} onValueChange={setSection}>
      <TabsList>{['overview', 'members', 'benefits', 'compare', 'pricing', 'submission'].map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
      <TabsContent value="overview" className="mt-4"><MedicalOverviewPanel quote={quote} onMembers={() => setSection('members')} onBenefits={() => setSection('benefits')} onPricing={() => setSection('pricing')}
        underwriting={<MedicalUnderwritingAction action={action} subAction={subAction} editing busy={false} onAction={(value) => { setAction(value); setSubAction('') }} onSubAction={setSubAction} onEdit={() => {}} onSave={() => {}} />} /></TabsContent>
      <TabsContent value="members"><MedicalMembersPanel quote={quote} /></TabsContent>
      <TabsContent value="benefits"><MedicalPlanBenefitsPanel quote={quote} onCompare={() => setSection('compare')} /></TabsContent>
      <TabsContent value="compare"><MedicalComparePlansPanel quote={quote} /></TabsContent>
      <TabsContent value="pricing"><MedicalPricingPanel quote={quote} /></TabsContent>
      <TabsContent value="submission"><MedicalSubmissionPanel quote={quote} /></TabsContent>
    </Tabs>
  </main>
  return <div className={dark || new URLSearchParams(location.search).has('dark') ? 'dark' : ''}>
    <div className="min-h-screen bg-background text-foreground">
      {!inner ? <nav aria-label="Preview controls" className="sticky top-0 z-50 flex flex-wrap gap-3 border-b border-border-soft bg-surface p-3">
        <Button type="button" size="sm" onClick={() => setDark(!dark)}>{dark ? 'Light preview' : 'Dark preview'}</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setMobile(!mobile)}>{mobile ? 'Desktop preview' : 'Mobile preview'}</Button>
        <span className="self-center text-xs text-muted-foreground">Development component preview</span>
      </nav> : null}
      {mobile ? <iframe title="Mobile medical quote preview" src={`/scripts/medical-quote-preview.html?inner=1${dark ? '&dark=1' : ''}`} style={{ display: 'block', margin: '0 auto', height: '80vh', width: 390, maxWidth: '100%' }} className="border-x border-border-soft" /> : content}
    </div>
  </div>
}

createRoot(document.getElementById('root')!).render(<Preview />)
