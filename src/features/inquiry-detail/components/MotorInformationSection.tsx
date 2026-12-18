import { Field, ReadOnlyValue } from './WorkspaceFields'
import { Car, UserRound } from 'lucide-react'
import { InquirySection, InquiryInformationSection } from './InquiryWorkspacePanels'
import { parseMotorCustomerData, motorDriverFields, motorVehicleFields, motorAnswer } from '../../../lib/motorInquiry'

export function MotorInformationSection({ title, data, driver = false, expanded = false }: { title: string; data?: string; driver?: boolean; expanded?: boolean }) {
  const parsed = parseMotorCustomerData(data)
  const Section = expanded ? InquiryInformationSection : InquirySection
  return (
    <Section title={title} icon={driver ? UserRound : Car}>
      {!parsed ? <p className="text-sm text-muted-foreground">Submitted information is not available for this inquiry.</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {(driver ? motorDriverFields : motorVehicleFields).map(([label, property]) => (
          <Field key={property} label={label}><ReadOnlyValue value={motorAnswer(parsed, property, driver)} /></Field>
        ))}
      </div>
    </Section>
  )
}
