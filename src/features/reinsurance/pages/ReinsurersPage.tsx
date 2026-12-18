import { useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Handshake, MailCheck, Network, Plus, Rows3, type LucideIcon } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Select } from '../../../components/ui/Select'
import { useAsyncData } from '../../../hooks/useAsyncData'
import {
  createReinsurer,
  listCessionLines,
  listCessionLookupOptions,
  listFacOffers,
  listFacPlacementLookupOptions,
  listReinsurerAccountOptions,
  listReinsurers,
  listTreatyLayerLookupOptions,
  listTreatyLookupOptions,
  listTreatyParticipations,
  updateReinsurer,
  type CessionLineRecord,
  type FacOfferRecord,
  type ReinsuranceLookupOption,
  type ReinsurerRecord,
  type ReinsurerSaveInput,
  type TreatyParticipationRecord,
} from '../../../services/reinsuranceService'

const tableColumns: Array<{
  key: keyof ReinsurerRecord
  label: string
  render?: (record: ReinsurerRecord) => string
}> = [
  { key: 'name', label: 'Name' },
  { key: 'currentExposure', label: 'Current Exposure', render: (record) => formatMoney(record.currentExposure) },
  { key: 'maxExposureLimit', label: 'Max Exposure Limit', render: (record) => formatMoney(record.maxExposureLimit) },
  { key: 'isApproved', label: 'Approved' },
  { key: 'ratingAgency', label: 'Rating Agency' },
  { key: 'securityRating', label: 'Security Rating' },
  { key: 'shariahCompliant', label: 'Shariah Compliant' },
  { key: 'country', label: 'Country' },
]

const yesNoOptions = [
  { value: 'Select', label: 'Select option' },
  { value: 'Yes', label: 'Yes' },
  { value: 'No', label: 'No' },
]

const partyTypeOptions = [
  { value: 'Select', label: 'Select party type' },
  { value: 'Reinsurer', label: 'Reinsurer' },
  { value: 'National Reinsurer', label: 'National Reinsurer' },
  { value: 'Reinsurance Broker', label: 'Reinsurance Broker' },
  { value: 'Retakaful Operator', label: 'Retakaful Operator' },
]

const ratingAgencyOptions = [
  { value: 'Select', label: 'Select rating agency' },
  { value: 'AM Best', label: 'AM Best' },
  { value: 'S&P', label: 'S&P' },
  { value: 'S&P Global', label: 'S&P Global' },
  { value: "Moody's", label: "Moody's" },
  { value: 'Fitch', label: 'Fitch' },
  { value: 'Unrated', label: 'Unrated' },
]

const securityRatingOptions = [
  { value: 'Select', label: 'Select security rating' },
  { value: 'AAA ... B', label: 'AAA ... B' },
  { value: 'A-', label: 'A-' },
  { value: 'BBB+', label: 'BBB+' },
  { value: 'Unrated', label: 'Unrated' },
]

const countryOptions = [
  { value: 'Select', label: 'Select country' },
  { value: 'UAE', label: 'UAE' },
  { value: 'United Arab Emirates', label: 'United Arab Emirates' },
  { value: 'Australia', label: 'Australia' },
  { value: 'Qatar', label: 'Qatar' },
  { value: 'Oman', label: 'Oman' },
  { value: 'Pakistan', label: 'Pakistan' },
  { value: 'UK', label: 'UK' },
  { value: 'USA', label: 'USA' },
]

type ReinsurerDetailTab = 'details' | 'treatyParticipations' | 'facOffers' | 'cessionLines'

interface ReinsurerCreateFormState {
  name: string
  accountId: string
  currentExposure: string
  maxExposureLimit: string
  isApproved: string
  partyType: string
  ratingAgency: string
  ratingExpiryDate: string
  securityRating: string
  shariahApprovalRef: string
  shariahCompliant: string
  country: string
}

interface ReinsurerEditFormState {
  name: string
  accountId: string
  currentExposure: string
  maxExposureLimit: string
  isApproved: 'Yes' | 'No'
  partyType: string
  ratingAgency: string
  ratingExpiryDate: string
  securityRating: string
  shariahApprovalRef: string
  shariahCompliant: 'Yes' | 'No'
  country: string
}

const emptyCreateForm: ReinsurerCreateFormState = {
  name: '',
  accountId: '',
  currentExposure: '',
  maxExposureLimit: '',
  isApproved: 'Select',
  partyType: 'Select',
  ratingAgency: 'Select',
  ratingExpiryDate: '',
  securityRating: 'Select',
  shariahApprovalRef: '',
  shariahCompliant: 'Select',
  country: 'Select',
}

export function ReinsurersPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const routeState = location.state as { selectedId?: string } | null
  const [selectedId, setSelectedId] = useState<string | null>(routeState?.selectedId ?? null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const { data, loading, error } = useAsyncData(async () => {
    const [
      records,
      accountOptions,
      treatyOptions,
      treatyLayerOptions,
      placementOptions,
      cessionOptions,
      treatyParticipations,
      facOffers,
      cessionLines,
    ] = await Promise.all([
      listReinsurers(),
      listReinsurerAccountOptions(),
      listTreatyLookupOptions(),
      listTreatyLayerLookupOptions(),
      listFacPlacementLookupOptions(),
      listCessionLookupOptions(),
      listTreatyParticipations(),
      listFacOffers(),
      listCessionLines(),
    ])
    return {
      records,
      accountOptions,
      treatyOptions,
      treatyLayerOptions,
      placementOptions,
      cessionOptions,
      treatyParticipations,
      facOffers,
      cessionLines,
    }
  }, [refreshKey])
  const records = data?.records ?? []
  const accountOptions = data?.accountOptions ?? []
  const treatyOptions = data?.treatyOptions ?? []
  const treatyLayerOptions = data?.treatyLayerOptions ?? []
  const placementOptions = data?.placementOptions ?? []
  const cessionOptions = data?.cessionOptions ?? []
  const treatyParticipations = data?.treatyParticipations ?? []
  const facOffers = data?.facOffers ?? []
  const cessionLines = data?.cessionLines ?? []
  const selected = useMemo(
    () => records.find((record) => record.id === selectedId),
    [records, selectedId],
  )

  if (selected) {
    return (
      <ReinsurerDetail
        record={selected}
        accountOptions={accountOptions}
        treatyOptions={treatyOptions}
        treatyLayerOptions={treatyLayerOptions}
        placementOptions={placementOptions}
        cessionOptions={cessionOptions}
        treatyParticipations={treatyParticipations}
        facOffers={facOffers}
        cessionLines={cessionLines}
        onBack={() => setSelectedId(null)}
        onOpenRelatedRecord={(path, relatedId) => navigate(path, { state: { selectedId: relatedId } })}
        onSave={async (updatedRecord) => {
          await updateReinsurer(updatedRecord.id, toSaveInput(updatedRecord))
          setRefreshKey((value) => value + 1)
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Handshake}
        eyebrow="Reinsurance"
        title="Reinsurers"
        description="Approved counterparties, exposure controls, ratings, and Shariah status."
        actions={
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Reinsurer
          </Button>
        }
      />

      {loading ? (
        <Card className="text-sm text-muted-foreground">Loading reinsurers...</Card>
      ) : error ? (
        <Card className="border-danger/20 bg-danger/5 text-sm text-danger">{error}</Card>
      ) : (
        <Card padding="none" variant="premium" className="overflow-hidden">
          <div className="scrollbar-sleek overflow-x-auto">
            <table className="w-full min-w-[1320px] border-collapse">
              <thead className="bg-surface-muted/90">
                <tr>
                  {tableColumns.map((column) => (
                    <TableHeader key={column.key}>{column.label}</TableHeader>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr className="bg-surface">
                    <td colSpan={tableColumns.length} className="px-6 py-12 text-center">
                      <p className="text-base font-semibold">No reinsurers found</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        The aur_reinsurers datasource is connected, but there are no records for this view yet.
                      </p>
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                  <tr
                    key={record.id}
                    onClick={() => setSelectedId(record.id)}
                    className="cursor-pointer border-b border-border-soft/80 bg-surface transition hover:bg-primary/5"
                  >
                    {tableColumns.map((column) => (
                      <td key={column.key} className="px-4 py-4 align-middle text-[13px]">
                        {column.key === 'name' ? (
                          <button
                            type="button"
                            className="group inline-flex items-center gap-2 text-left font-semibold text-primary"
                            onClick={(event) => {
                              event.stopPropagation()
                              setSelectedId(record.id)
                            }}
                          >
                            {record.name}
                          </button>
                        ) : column.key === 'accountId' ? (
                          <span className="font-semibold text-primary">
                            {getLookupDisplayValue(accountOptions, record.accountLookupId, record.accountId)}
                          </span>
                        ) : column.key === 'isApproved' ? (
                          <Badge variant={record.isApproved === 'Yes' ? 'approved' : 'pending'}>
                            {record.isApproved}
                          </Badge>
                        ) : column.key === 'shariahCompliant' ? (
                          <Badge variant={record.shariahCompliant === 'Yes' ? 'approved' : 'neutral'}>
                            {record.shariahCompliant}
                          </Badge>
                        ) : (
                          <span className="text-foreground">
                            {column.render ? column.render(record) : String(record[column.key])}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {isCreateOpen ? (
        <CreateReinsurerModal
          accountOptions={accountOptions}
          onClose={() => setIsCreateOpen(false)}
          onCreate={async (form) => {
            await createReinsurer({
              name: form.name.trim() || 'Untitled Reinsurer',
              accountLookupId: resolveLookupValue(form.accountId),
              maxExposureLimit: parseMoneyInput(form.maxExposureLimit),
              isApproved: resolveYesNo(form.isApproved, 'No'),
              partyType: resolveSelectValue(form.partyType, 'Reinsurer'),
              ratingAgency: resolveSelectValue(form.ratingAgency, 'Unrated'),
              ratingExpiryDate: form.ratingExpiryDate || new Date().toISOString(),
              securityRating: resolveSelectValue(form.securityRating, 'Unrated'),
              shariahApprovalRef: form.shariahApprovalRef.trim() || '---',
              shariahCompliant: resolveYesNo(form.shariahCompliant, 'No'),
              country: resolveSelectValue(form.country, 'UAE'),
            })
            setRefreshKey((value) => value + 1)
            setIsCreateOpen(false)
          }}
        />
      ) : null}
    </div>
  )
}

function CreateReinsurerModal({
  accountOptions,
  onClose,
  onCreate,
}: {
  accountOptions: ReinsuranceLookupOption[]
  onClose: () => void
  onCreate: (form: ReinsurerCreateFormState) => Promise<void>
}) {
  const [form, setForm] = useState<ReinsurerCreateFormState>(emptyCreateForm)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const updateForm = <Key extends keyof ReinsurerCreateFormState>(
    key: Key,
    value: ReinsurerCreateFormState[Key],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const submitForm = async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      await onCreate(form)
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : 'Unable to create reinsurer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 !mt-0 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-[22px] border border-border-soft bg-surface shadow-[0_28px_90px_rgba(15,23,42,0.32)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-soft px-5 py-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Reinsurance
            </p>
            <h2 className="mt-1 text-xl font-bold">Create reinsurer</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a reinsurer using the shared premium Reinsurance form pattern.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1.5 text-[12px] font-semibold text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            Close
          </button>
        </div>

        <div className="scrollbar-sleek flex-1 overflow-y-auto px-5 py-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ModalField label="Name">
              <Input
                value={form.name}
                onChange={(event) => updateForm('name', event.target.value)}
                placeholder="Enter reinsurer name"
              />
            </ModalField>
            <ModalField label="Account Id">
              <Select
                value={form.accountId}
                onValueChange={(value) => updateForm('accountId', value)}
                options={buildLookupOptions(accountOptions, 'Look for Account Id')}
                placeholder="Look for Account Id"
              />
            </ModalField>
            <ModalField label="Current Exposure">
              <Input
                value={form.currentExposure}
                onChange={(event) => updateForm('currentExposure', event.target.value)}
                placeholder="Calculated after capacity activity"
                disabled
              />
            </ModalField>
            <ModalField label="Max Exposure Limit">
              <Input
                value={form.maxExposureLimit}
                onChange={(event) => updateForm('maxExposureLimit', event.target.value)}
                placeholder="Enter max exposure limit"
              />
            </ModalField>
            <ModalField label="Is Approved">
              <Select
                value={form.isApproved}
                onValueChange={(value) => updateForm('isApproved', value)}
                options={yesNoOptions}
                placeholder="Select"
              />
            </ModalField>
            <ModalField label="Party Type">
              <Select
                value={form.partyType}
                onValueChange={(value) => updateForm('partyType', value)}
                options={partyTypeOptions}
                placeholder="Select"
              />
            </ModalField>
            <ModalField label="Rating Agency">
              <Select
                value={form.ratingAgency}
                onValueChange={(value) => updateForm('ratingAgency', value)}
                options={ratingAgencyOptions}
                placeholder="Select"
              />
            </ModalField>
            <ModalField label="Rating Expiry Date">
              <CalendarDateField
                value={form.ratingExpiryDate}
                onChange={(value) => updateForm('ratingExpiryDate', value)}
              />
            </ModalField>
            <ModalField label="Security Rating">
              <Select
                value={form.securityRating}
                onValueChange={(value) => updateForm('securityRating', value)}
                options={securityRatingOptions}
                placeholder="Select"
              />
            </ModalField>
            <ModalField label="Shariah Approval Ref">
              <Input
                value={form.shariahApprovalRef}
                onChange={(event) => updateForm('shariahApprovalRef', event.target.value)}
                placeholder="Enter Shariah approval reference"
              />
            </ModalField>
            <ModalField label="Shariah Compliant">
              <Select
                value={form.shariahCompliant}
                onValueChange={(value) => updateForm('shariahCompliant', value)}
                options={yesNoOptions}
                placeholder="Select"
              />
            </ModalField>
            <ModalField label="Country">
              <Select
                value={form.country}
                onValueChange={(value) => updateForm('country', value)}
                options={countryOptions}
                placeholder="Select"
              />
            </ModalField>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border-soft bg-surface px-5 py-4">
          {submitError ? <p className="text-sm text-danger">{submitError}</p> : <span />}
          <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" disabled={submitting} onClick={() => void submitForm()}>
            {submitting ? 'Creating...' : 'Create Record'}
          </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CalendarDateField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const selectedDate = parseDateValue(value)
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => selectedDate ?? new Date())
  const calendarDays = buildCalendarDays(viewDate)
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(viewDate)

  const selectDate = (date: Date) => {
    onChange(formatInputDate(date))
    setViewDate(date)
    setOpen(false)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="form-field-surface flex h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-sm text-foreground shadow-sm outline-none transition hover:border-primary/30 focus:border-primary focus:ring-1 focus:ring-primary dark:border-white/10"
      >
        <span className={value ? '' : 'text-[#94A3B8]'}>
          {selectedDate ? formatDate(selectedDate.toISOString()) : 'Select rating expiry date'}
        </span>
        <CalendarDays className="h-4 w-4 text-muted-foreground" />
      </button>

      {open ? (
        <div className="absolute left-0 top-[calc(100%+0.5rem)] z-[70] w-[292px] rounded-2xl border border-border-soft bg-surface p-3 shadow-[0_18px_50px_rgba(15,23,42,0.18)]">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewDate((current) => addMonths(current, -1))}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-bold">{monthLabel}</p>
            <button
              type="button"
              onClick={() => setViewDate((current) => addMonths(current, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1">
            {calendarDays.map((date) => {
              const inMonth = date.getMonth() === viewDate.getMonth()
              const selected = selectedDate ? isSameDay(date, selectedDate) : false
              const today = isSameDay(date, new Date())
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => selectDate(date)}
                  className={`flex h-8 items-center justify-center rounded-lg text-[12px] font-semibold transition ${
                    selected
                      ? 'bg-primary text-white shadow-glow'
                      : today
                        ? 'border border-primary/30 bg-primary/8 text-primary'
                        : inMonth
                          ? 'text-foreground hover:bg-primary/10 hover:text-primary'
                          : 'text-muted-foreground/55 hover:bg-surface-muted'
                  }`}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border-soft pt-3">
            <button
              type="button"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
              className="rounded-full px-3 py-1.5 text-[12px] font-semibold text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => selectDate(new Date())}
              className="rounded-full bg-primary px-3 py-1.5 text-[12px] font-semibold text-white shadow-glow transition hover:bg-primary-dark"
            >
              Today
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function ModalField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  )
}

function ReinsurerDetail({
  record,
  accountOptions,
  treatyOptions,
  treatyLayerOptions,
  placementOptions,
  cessionOptions,
  treatyParticipations,
  facOffers,
  cessionLines,
  onBack,
  onOpenRelatedRecord,
  onSave,
}: {
  record: ReinsurerRecord
  accountOptions: ReinsuranceLookupOption[]
  treatyOptions: ReinsuranceLookupOption[]
  treatyLayerOptions: ReinsuranceLookupOption[]
  placementOptions: ReinsuranceLookupOption[]
  cessionOptions: ReinsuranceLookupOption[]
  treatyParticipations: TreatyParticipationRecord[]
  facOffers: FacOfferRecord[]
  cessionLines: CessionLineRecord[]
  onBack: () => void
  onOpenRelatedRecord: (path: string, recordId: string) => void
  onSave: (record: ReinsurerRecord) => Promise<void>
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<ReinsurerDetailTab>('details')
  const [form, setForm] = useState<ReinsurerEditFormState>(() => toEditForm(record))
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const relatedTreatyParticipations = useMemo(
    () => treatyParticipations.filter((item) => isSameLookupId(item.reinsurerLookupId, record.id)),
    [record.id, treatyParticipations],
  )
  const relatedFacOffers = useMemo(
    () => facOffers.filter((item) => isSameLookupId(item.reinsurerLookupId, record.id)),
    [facOffers, record.id],
  )
  const relatedCessionLines = useMemo(
    () => cessionLines.filter((item) => isSameLookupId(item.reinsurerLookupId, record.id)),
    [cessionLines, record.id],
  )
  const tabs: Array<{
    id: ReinsurerDetailTab
    label: string
    count?: number
    icon: LucideIcon
  }> = [
    { id: 'details', label: 'Reinsurer Details', icon: Handshake },
    { id: 'treatyParticipations', label: 'Treaty Participations', count: relatedTreatyParticipations.length, icon: Network },
    { id: 'facOffers', label: 'Fac Offers', count: relatedFacOffers.length, icon: MailCheck },
    { id: 'cessionLines', label: 'Cession Lines', count: relatedCessionLines.length, icon: Rows3 },
  ]

  const updateForm = <Key extends keyof ReinsurerEditFormState>(
    key: Key,
    value: ReinsurerEditFormState[Key],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const cancelEdit = () => {
    setForm(toEditForm(record))
    setIsEditing(false)
  }

  const saveEdit = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      await onSave({
        ...record,
        name: form.name.trim() || record.name,
        accountId: resolveLookupLabel(accountOptions, form.accountId, record.accountId),
        accountLookupId: resolveLookupValue(form.accountId),
        maxExposureLimit: parseMoneyInput(form.maxExposureLimit),
        isApproved: form.isApproved,
        partyType: form.partyType,
        ratingAgency: form.ratingAgency,
        ratingExpiryDate: form.ratingExpiryDate || record.ratingExpiryDate,
        securityRating: form.securityRating.trim() || '---',
        shariahApprovalRef: form.shariahApprovalRef.trim() || '---',
        shariahCompliant: form.shariahCompliant,
        country: form.country,
      })
      setIsEditing(false)
    } catch (cause) {
      setSaveError(cause instanceof Error ? cause.message : 'Unable to save reinsurer.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" />
        Back to Reinsurers
      </Button>

      <PageHeader
        icon={Handshake}
        eyebrow="Reinsurance"
        title={record.name}
        description="Reinsurer exposure, rating, approval, and compliance details."
        actions={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {isEditing ? (
              <>
                <Button variant="secondary" onClick={cancelEdit}>
                  Cancel
                </Button>
                <Button disabled={saving} onClick={() => void saveEdit()}>
                  {saving ? 'Saving...' : 'Save Reinsurer'}
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                Edit Reinsurer
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-2 rounded-2xl border border-border-soft bg-surface p-2 shadow-sm lg:grid-cols-4">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-primary text-white shadow-glow'
                  : 'text-muted-foreground hover:bg-primary/8 hover:text-primary'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' ? (
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? 'bg-white/18 text-white' : 'bg-primary/10 text-primary'}`}>
                  {tab.count}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {activeTab === 'details' ? (
      <Card variant="premium" className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Reinsurer Form
            </p>
            <h2 className="mt-1 text-xl font-bold">{record.name}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={record.isApproved === 'Yes' ? 'approved' : 'pending'}>
              Approved: {record.isApproved}
            </Badge>
            <Badge variant="info">{record.partyType}</Badge>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {saveError ? (
            <div className="lg:col-span-2 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
              {saveError}
            </div>
          ) : null}
          {isEditing ? (
            <>
              <EditableField label="Name">
                <Input value={form.name} onChange={(event) => updateForm('name', event.target.value)} />
              </EditableField>
              <EditableField label="Account Id">
                <Select
                  value={form.accountId}
                  onValueChange={(value) => updateForm('accountId', value)}
                  options={buildLookupOptions(accountOptions, 'Look for Account Id')}
                  placeholder="Look for Account Id"
                />
              </EditableField>
              <ReadOnlyField
                label="Current Exposure"
                value={formatMoney(record.currentExposure)}
                helper={`Last updated: ${formatDateTime(record.lastUpdated)}`}
              />
              <EditableField label="Max Exposure Limit">
                <Input
                  value={form.maxExposureLimit}
                  onChange={(event) => updateForm('maxExposureLimit', event.target.value)}
                />
              </EditableField>
              <EditableField label="Is Approved">
                <Select
                  value={form.isApproved}
                  onValueChange={(value) => updateForm('isApproved', resolveYesNo(value, form.isApproved))}
                  options={yesNoOptions}
                  placeholder="Select"
                />
              </EditableField>
              <EditableField label="Party Type">
                <Select
                  value={form.partyType}
                  onValueChange={(value) => updateForm('partyType', resolveSelectValue(value, form.partyType))}
                  options={partyTypeOptions}
                  placeholder="Select"
                />
              </EditableField>
              <EditableField label="Rating Agency">
                <Select
                  value={form.ratingAgency}
                  onValueChange={(value) => updateForm('ratingAgency', resolveSelectValue(value, form.ratingAgency))}
                  options={ratingAgencyOptions}
                  placeholder="Select"
                />
              </EditableField>
              <EditableField label="Rating Expiry Date">
                <CalendarDateField
                  value={form.ratingExpiryDate}
                  onChange={(value) => updateForm('ratingExpiryDate', value)}
                />
              </EditableField>
              <EditableField label="Security Rating">
                <Select
                  value={form.securityRating}
                  onValueChange={(value) => updateForm('securityRating', resolveSelectValue(value, form.securityRating))}
                  options={securityRatingOptions}
                  placeholder="Select"
                />
              </EditableField>
              <EditableField label="Shariah Approval Ref">
                <Input
                  value={form.shariahApprovalRef}
                  onChange={(event) => updateForm('shariahApprovalRef', event.target.value)}
                />
              </EditableField>
              <EditableField label="Shariah Compliant">
                <Select
                  value={form.shariahCompliant}
                  onValueChange={(value) => updateForm('shariahCompliant', resolveYesNo(value, form.shariahCompliant))}
                  options={yesNoOptions}
                  placeholder="Select"
                />
              </EditableField>
              <EditableField label="Country">
                <Select
                  value={form.country}
                  onValueChange={(value) => updateForm('country', resolveSelectValue(value, form.country))}
                  options={countryOptions}
                  placeholder="Select"
                />
              </EditableField>
            </>
          ) : (
            <>
              <ReadOnlyField label="Name" value={record.name} />
              <ReadOnlyField label="Account Id" value={getLookupDisplayValue(accountOptions, record.accountLookupId, record.accountId)} />
              <ReadOnlyField
                label="Current Exposure"
                value={formatMoney(record.currentExposure)}
                helper={`Last updated: ${formatDateTime(record.lastUpdated)}`}
              />
              <ReadOnlyField label="Max Exposure Limit" value={formatMoney(record.maxExposureLimit)} />
              <ReadOnlyField label="Is Approved" value={record.isApproved} />
              <ReadOnlyField label="Party Type" value={record.partyType} />
              <ReadOnlyField label="Rating Agency" value={record.ratingAgency} />
              <ReadOnlyField label="Rating Expiry Date" value={formatDate(record.ratingExpiryDate)} />
              <ReadOnlyField label="Security Rating" value={record.securityRating} />
              <ReadOnlyField label="Shariah Approval Ref" value={record.shariahApprovalRef} />
              <ReadOnlyField label="Shariah Compliant" value={record.shariahCompliant} />
              <ReadOnlyField label="Country" value={record.country} />
            </>
          )}
        </div>
      </Card>
      ) : activeTab === 'treatyParticipations' ? (
        <RelatedTreatyParticipationsGrid
          records={relatedTreatyParticipations}
          treatyOptions={treatyOptions}
          treatyLayerOptions={treatyLayerOptions}
          onOpen={(recordId) => onOpenRelatedRecord('/reinsurance/treaty-participations', recordId)}
        />
      ) : activeTab === 'facOffers' ? (
        <RelatedFacOffersGrid
          records={relatedFacOffers}
          placementOptions={placementOptions}
          onOpen={(recordId) => onOpenRelatedRecord('/reinsurance/fac-offers', recordId)}
        />
      ) : (
        <RelatedCessionLinesGrid
          records={relatedCessionLines}
          cessionOptions={cessionOptions}
          treatyOptions={treatyOptions}
          onOpen={(recordId) => onOpenRelatedRecord('/reinsurance/cession-lines', recordId)}
        />
      )}
    </div>
  )
}

function RelatedTreatyParticipationsGrid({
  records,
  treatyOptions,
  treatyLayerOptions,
  onOpen,
}: {
  records: TreatyParticipationRecord[]
  treatyOptions: ReinsuranceLookupOption[]
  treatyLayerOptions: ReinsuranceLookupOption[]
  onOpen: (recordId: string) => void
}) {
  return (
    <RelatedGridCard
      title="Treaty Participations"
      count={records.length}
      emptyMessage="No treaty participations are linked to this reinsurer."
      columns={['Name', 'Is Leader', 'Share Percentage', 'Treaty Id', 'Treaty Layer Id']}
      rows={records.map((record) => ({
        id: record.id,
        cells: [
          <span className="font-semibold text-primary">{record.name}</span>,
          <Badge variant={record.isLeader === 'Yes' ? 'approved' : 'neutral'}>{record.isLeader}</Badge>,
          formatDecimal(record.sharePercentage),
          <span className="font-semibold text-primary">{getLookupDisplayValue(treatyOptions, record.treatyLookupId, record.treatyId)}</span>,
          <span className="font-semibold text-primary">{getLookupDisplayValue(treatyLayerOptions, record.treatyLayerLookupId, record.treatyLayerId)}</span>,
        ],
      }))}
      onOpen={onOpen}
    />
  )
}

function RelatedFacOffersGrid({
  records,
  placementOptions,
  onOpen,
}: {
  records: FacOfferRecord[]
  placementOptions: ReinsuranceLookupOption[]
  onOpen: (recordId: string) => void
}) {
  return (
    <RelatedGridCard
      title="Fac Offers"
      count={records.length}
      emptyMessage="No fac offers are linked to this reinsurer."
      columns={['Name', 'Is Leader', 'Placement Id', 'Signed Line Percentage', 'Status Reason']}
      rows={records.map((record) => ({
        id: record.id,
        cells: [
          <span className="font-semibold text-primary">{record.name}</span>,
          <Badge variant={record.isLeader === 'Yes' ? 'approved' : 'neutral'}>{record.isLeader}</Badge>,
          <span className="font-semibold text-primary">{getLookupDisplayValue(placementOptions, record.placementLookupId, record.placementId)}</span>,
          formatDecimal(record.signedLinePercentage),
          <Badge variant={record.statusReason === 'Accepted' ? 'approved' : record.statusReason === 'Declined' ? 'rejected' : 'pending'}>
            {record.statusReason}
          </Badge>,
        ],
      }))}
      onOpen={onOpen}
    />
  )
}

function RelatedCessionLinesGrid({
  records,
  cessionOptions,
  treatyOptions,
  onOpen,
}: {
  records: CessionLineRecord[]
  cessionOptions: ReinsuranceLookupOption[]
  treatyOptions: ReinsuranceLookupOption[]
  onOpen: (recordId: string) => void
}) {
  return (
    <RelatedGridCard
      title="Cession Lines"
      count={records.length}
      emptyMessage="No cession lines are linked to this reinsurer."
      columns={['Name', 'Cession Basis', 'Cession Id', 'Net Due', 'Treaty Id']}
      rows={records.map((record) => ({
        id: record.id,
        cells: [
          <span className="font-semibold text-primary">{record.name}</span>,
          record.cessionBasis,
          <span className="font-semibold text-primary">{getLookupDisplayValue(cessionOptions, record.cessionLookupId, record.cessionId)}</span>,
          formatMoney(record.netDue),
          <span className="font-semibold text-primary">{getLookupDisplayValue(treatyOptions, record.treatyLookupId, record.treatyId)}</span>,
        ],
      }))}
      onOpen={onOpen}
    />
  )
}

function RelatedGridCard({
  title,
  count,
  emptyMessage,
  columns,
  rows,
  onOpen,
}: {
  title: string
  count: number
  emptyMessage: string
  columns: string[]
  rows: Array<{ id: string; cells: ReactNode[] }>
  onOpen: (recordId: string) => void
}) {
  return (
    <Card padding="none" variant="premium" className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border-soft px-5 py-4">
        <div>
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">Related records linked to this reinsurer.</p>
        </div>
        <Badge variant="info">{count}</Badge>
      </div>
      <div className="scrollbar-sleek overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse">
          <thead className="bg-surface-muted/90">
            <tr>{columns.map((column) => <TableHeader key={column}>{column}</TableHeader>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr className="bg-surface">
                <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-muted-foreground">
                  {emptyMessage}
                </td>
              </tr>
            ) : rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onOpen(row.id)}
                className="cursor-pointer border-b border-border-soft/80 bg-surface transition hover:bg-primary/5"
              >
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-4 align-middle text-[13px] text-foreground">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function TableHeader({ children }: { children: string }) {
  return (
    <th className="px-4 py-4 text-left text-[12px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
      {children}
    </th>
  )
}

function ReadOnlyField({
  label,
  value,
  helper,
}: {
  label: string
  value: string
  helper?: string
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 min-h-[34px]">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {helper ? <p className="mt-1 text-[12px] text-muted-foreground">{helper}</p> : null}
      </div>
      <div className="form-field-surface min-h-[42px] rounded-xl border border-border-soft px-4 py-2.5 text-sm text-foreground">
        {value}
      </div>
    </div>
  )
}

function EditableField({
  label,
  helper,
  children,
}: {
  label: string
  helper?: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 min-h-[34px]">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {helper ? <p className="mt-1 text-[12px] text-muted-foreground">{helper}</p> : null}
      </div>
      {children}
    </div>
  )
}

function toEditForm(record: ReinsurerRecord): ReinsurerEditFormState {
  return {
    name: record.name,
    accountId: record.accountLookupId || 'Select',
    currentExposure: formatMoney(record.currentExposure),
    maxExposureLimit: formatMoney(record.maxExposureLimit),
    isApproved: record.isApproved,
    partyType: record.partyType,
    ratingAgency: record.ratingAgency,
    ratingExpiryDate: record.ratingExpiryDate,
    securityRating: record.securityRating,
    shariahApprovalRef: record.shariahApprovalRef,
    shariahCompliant: record.shariahCompliant,
    country: record.country,
  }
}

function toSaveInput(record: ReinsurerRecord): ReinsurerSaveInput {
  return {
    name: record.name,
    accountLookupId: record.accountLookupId,
    maxExposureLimit: record.maxExposureLimit,
    isApproved: record.isApproved,
    partyType: record.partyType,
    ratingAgency: record.ratingAgency,
    ratingExpiryDate: record.ratingExpiryDate,
    securityRating: record.securityRating,
    shariahApprovalRef: record.shariahApprovalRef,
    shariahCompliant: record.shariahCompliant,
    country: record.country,
  }
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function parseMoneyInput(value: string) {
  const normalized = Number.parseFloat(value.replace(/[$,\s]/g, ''))
  return Number.isFinite(normalized) ? normalized : 0
}

function resolveSelectValue(value: string, fallback: string) {
  return value && value !== 'Select' ? value : fallback
}

function resolveYesNo(value: string, fallback: 'Yes' | 'No'): 'Yes' | 'No' {
  return value === 'Yes' || value === 'No' ? value : fallback
}

function buildLookupOptions(options: ReinsuranceLookupOption[], placeholder: string) {
  return [
    { value: 'Select', label: placeholder },
    ...options.map((option) => ({ value: option.value, label: option.label })),
  ]
}

function resolveLookupValue(value: string) {
  return value && value !== 'Select' ? value : ''
}

function resolveLookupLabel(options: ReinsuranceLookupOption[], value: string, fallback: string) {
  if (!value || value === 'Select') return '---'
  return options.find((option) => option.value === value)?.label ?? fallback
}

function getLookupDisplayValue(options: ReinsuranceLookupOption[], lookupId: string, fallback: string) {
  if (!lookupId) return fallback
  return options.find((option) => option.value.toLowerCase() === lookupId.toLowerCase())?.label ?? fallback
}

function isSameLookupId(left: string, right: string) {
  return normalizeLookupId(left) === normalizeLookupId(right)
}

function normalizeLookupId(value: string) {
  return value.replace(/[{}]/g, '').trim().toLowerCase()
}

function formatDecimal(value: number) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function parseDateValue(value: string) {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

function formatInputDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function buildCalendarDays(viewDate: Date) {
  const start = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1)
  const startOffset = start.getDay()
  const firstVisibleDate = new Date(start)
  firstVisibleDate.setDate(start.getDate() - startOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstVisibleDate)
    date.setDate(firstVisibleDate.getDate() + index)
    return date
  })
}

function isSameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function formatDate(value: string) {
  if (!value) return '---'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '---'
  return new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function formatDateTime(value: string) {
  if (!value) return '---'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '---'
  return new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}
