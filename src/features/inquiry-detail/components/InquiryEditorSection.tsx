import type { InquiryDetail } from '../../../domain/app'
import type { InquiryFormState, InquiryEditorOptions } from '../types/workspace'
import { ClipboardList } from 'lucide-react'
import { InquiryInformationSection, InquirySection } from './InquiryWorkspacePanels'
import { Input } from '../../../components/ui/Input'
import { Field, ReadOnlyValue, PlanDetailsPreview, SelectField } from './WorkspaceFields'
import { findOptionLabel } from '../utils/inquiryForm'

export function InquiryEditorSection({ inquiry, form, setForm, options, isEditing, isMotorInsurance, isHealthInsurance }: {
  inquiry: InquiryDetail; form: InquiryFormState; setForm: (value: InquiryFormState) => void;
  options: InquiryEditorOptions; isEditing: boolean; isMotorInsurance: boolean; isHealthInsurance: boolean
}) {
  const DetailsSection = isHealthInsurance ? InquiryInformationSection : InquirySection
  return (<DetailsSection title="Inquiry Details" icon={ClipboardList} defaultOpen>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Name">
                        {isEditing ? (
                          <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                        ) : (
                          <ReadOnlyValue value={form.name} />
                        )}
                      </Field>
                      <Field label="Product">
                        {isEditing ? (
                          <SelectField value={form.productId} onChange={(value) => setForm({ ...form, productId: value })} options={options.products} />
                        ) : (
                          <ReadOnlyValue value={inquiry.productName} />
                        )}
                      </Field>
                      <Field label="Inquiry Type">
                        {isEditing ? (
                          <SelectField value={form.inquiryType} onChange={(value) => setForm({ ...form, inquiryType: value })} options={options.inquiryTypes} />
                        ) : (
                          <ReadOnlyValue value={findOptionLabel(options.inquiryTypes, form.inquiryType, inquiry.inquiryType)} />
                        )}
                      </Field>
                      <Field label="Inquiry Status">
                        {isEditing ? (
                          <SelectField value={form.inquiryStatus} onChange={(value) => setForm({ ...form, inquiryStatus: value })} options={options.inquiryStatuses} />
                        ) : (
                          <ReadOnlyValue value={findOptionLabel(options.inquiryStatuses, form.inquiryStatus, inquiry.status)} />
                        )}
                      </Field>
                      <Field label="Plan">
                        {isEditing ? (
                          <SelectField value={form.planId} onChange={(value) => setForm({ ...form, planId: value })} options={options.plans.map((item) => ({ id: item.id, name: item.name }))} />
                        ) : (
                          <ReadOnlyValue value={inquiry.planName} />
                        )}
                      </Field>
                      {isMotorInsurance ? (
                        <>
                          <Field label="Broker">
                            {isEditing ? (
                              <SelectField value={form.brokerId} onChange={(value) => setForm({ ...form, brokerId: value })} options={options.brokers} />
                            ) : (
                              <ReadOnlyValue value={inquiry.brokerName} />
                            )}
                          </Field>
                          <Field label="Broker Agent">
                            <ReadOnlyValue value={form.brokerAgentName} />
                          </Field>
                        </>
                      ) : (
                        <Field label="Insured Member">
                          <ReadOnlyValue value={form.brokerAgentName === 'No broker agent linked' || form.brokerAgentName === 'No contact linked' ? 'No insured member linked' : form.brokerAgentName} />
                        </Field>
                      )}
                      <div className="md:col-span-2">
                        <Field label="Plan Details">
                          {isEditing ? (
                            <textarea
                              className="form-field-surface min-h-[118px] w-full rounded-[16px] border border-border-soft px-4 py-3 text-sm font-medium text-foreground outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
                              value={form.planDetails}
                              onChange={(event) => setForm({ ...form, planDetails: event.target.value })}
                              placeholder="Enter plan details"
                            />
                          ) : (
                            <PlanDetailsPreview value={form.planDetails} />
                          )}
                        </Field>
                      </div>
                    </div>
                  </DetailsSection>)
}
