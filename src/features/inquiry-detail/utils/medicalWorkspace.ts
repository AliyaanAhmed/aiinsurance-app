import type { InquiryDetail } from '../../../domain/app'
import type { MedicalQuoteReference, QuoteFields, QuoteTableData } from '../types/medicalQuote'
import { benefitOptions, emirates, industries, plans } from '../data/medicalRatingCatalog'

export type JsonObject = { [key: string]: unknown }
export type MedicalDocument = { record: JsonObject; customer: JsonObject }
export type MedicalSection = 'overview' | 'members' | 'benefits' | 'compare' | 'pricing' | 'submission'
export interface MedicalBinding { key: string; label: string; section: MedicalSection; type: 'text' | 'number' | 'boolean'; options?: readonly string[]; choices?: ReadonlyArray<{ value: string; label: string }> }
export const object = (value: unknown): JsonObject => value && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : {}
export const array = (value: unknown): JsonObject[] => Array.isArray(value) ? value.map(object) : []
export const text = (value: unknown): string => value === null || value === undefined || value === '' ? 'Not provided' : typeof value === 'boolean' ? value ? 'Yes' : 'No' : String(value)
export const number = (value: unknown): number | undefined => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? undefined : Number(value)
export const money = (value: unknown) => number(value) === undefined ? 'Not provided' : `AED ${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const percent = (value: unknown) => number(value) === undefined ? 'Not provided' : `${Number(value)}%`
export function at(root: unknown, path: string): unknown { return path.split('.').reduce<unknown>((value, key) => object(value)[key] ?? (Array.isArray(value) ? value[Number(key)] : undefined), root) }
export function put(root: unknown, path: string, value: unknown) {
  const keys = path.split('.')
  let node = root as JsonObject
  keys.slice(0, -1).forEach((key, i) => {
    if (node[key] === null || typeof node[key] !== 'object') node[key] = /^\d+$/.test(keys[i + 1]) ? [] : {}
    node = node[key] as JsonObject
  })
  node[keys[keys.length - 1]] = value
}
export function parseMedicalCustomer(raw?: string): JsonObject {
  if (!raw?.trim()) return {}
  try { const parsed: unknown = JSON.parse(raw); if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(); return parsed as JsonObject }
  catch { throw new Error('The saved customer data is not a valid JSON object. Repair it before saving medical details.') }
}
export function medicalDocument(inquiry: InquiryDetail): MedicalDocument {
  return { customer: parseMedicalCustomer(inquiry.customerData), record: {
    aur_name: inquiry.name, aur_plan_details: inquiry.planDetails, aur_base_premium: inquiry.basePremium,
    aur_gross_premium: inquiry.grossPremium, aur_total_amount_charge: inquiry.totalCharge,
    aur_inquiry_type: inquiry.inquiryTypeValue, statuscode: inquiry.inquiryStatusValue,
    aur_tpa: inquiry.tpa, aur_tpa_network: inquiry.tpaNetworkValue,
    aur_underwriter_action_status: inquiry.underwriterActionStatus, aur_underwriter_sub_action: inquiry.underwriterSubAction,
  } }
}

/** Display adapters only read saved quote snapshots. There is no production fixture fallback. */
export function buildMedicalWorkspace(inquiry: InquiryDetail, doc: MedicalDocument, memberIndex = 0, categoryIndex = 0) {
  const bindings: Record<string, MedicalBinding> = {}
  const c = doc.customer, q = object(c.quote), p = object(q.pricing), breakdown = object(c.pricingBreakdown), premium = object(c.premium)
  const categories = array(q.categories), pricedCategories = array(p.categories)
  const members: JsonObject[] = array(q.census).length ? array(q.census) : array(c.members).map((member) => {
    const confirmed = object(member.confirmedDetails)
    return { ...member, name: member.fullName ?? member.name ?? confirmed.fullName, dob: member.dateOfBirth ?? member.dob ?? confirmed.dateOfBirth, relation: member.relationship ?? member.relation, fullName: member.fullName ?? confirmed.fullName, dateOfBirth: member.dateOfBirth ?? confirmed.dateOfBirth, gender: member.gender ?? confirmed.gender }
  })
  const memberRoot = array(q.census).length ? 'customer.quote.census' : 'customer.members'
  const category = categories[categoryIndex] ?? {}, selectedCategory = text(category.letter)
  const pc = pricedCategories.find((item) => item.letter === category.letter) ?? pricedCategories[categoryIndex] ?? {}
  const plan = object(pc.plan), contact = object(q.contact), applicant = object(c.applicant)
  const storedPlans = array(c.selectedPlans).length ? array(c.selectedPlans) : array(at(q, 'dataverseDetails.plans'))
  const storedPlan = storedPlans.find((item) => item.category === category.letter) ?? storedPlans[categoryIndex] ?? object(c.plan)
  const member = members[memberIndex] ?? {}, rows = array(p.memberRows)
  const matched = rows.filter((row) => member.id !== undefined ? row.id === member.id : row.name === member.name)
  const memberRate = matched.length === 1 ? matched[0] : {}
  const group = c.recordType === 'BrokerGroupQuote'
  const customerProfile = inquiry.account?.accountType === 751820001 ? inquiry.account.customerProfile ?? {} : {}
  const customerFallback: Record<string, unknown> = Object.fromEntries(Object.entries(customerProfile).map(([key, value]) => [`customer.quote.${['line', 'area', 'emirate', 'poBox'].includes(key) ? 'address.' : ''}${key}`, value]))
  const bind = (section: MedicalSection, label: string, key: string, format: (v: unknown) => string = text, options?: readonly string[]): readonly [string, string, string?] => {
    const value = at(doc, key)
    // Never turn a non-group inquiry into a fabricated BrokerGroupQuote.
    const editable = key.startsWith('record.') || group
    if (editable) bindings[key] = { key, label, section, type: typeof value === 'boolean' || /\.(declaration|previouslyInsured|insured)$|\.optional\./.test(key) ? 'boolean' : typeof value === 'number' || format === money || format === percent || /\.(totalEmployees|eligibleEmployees)$/.test(key) ? 'number' : 'text', options }
    const memberFallback = key.startsWith(`${memberRoot}.${memberIndex}.`) ? member[key.split('.').at(-1)!] : undefined
    return [label, format(value ?? customerFallback[key] ?? memberFallback), editable ? key : undefined]
  }
  const field = (label: string, value: unknown): readonly [string, string] => [label, text(value)]
  const provider = (value: unknown) => ({ nas: 'NAS', nextcare: 'Nextcare', globemed: 'GlobeMed' })[String(value) as 'nas'] ?? text(value)
  const annual = breakdown.totalAnnual ?? premium.exactTotalAmount ?? p.total ?? premium.totalAmountCharge ?? doc.record.aur_total_amount_charge
  const gross = breakdown.annualPremium ?? premium.grossPremium ?? p.premium ?? doc.record.aur_gross_premium
  const icp = breakdown.basmahFee ?? p.icpFee
  const vat = breakdown.vat ?? premium.vatAmount ?? p.vat
  const vatPct = breakdown.vatPercent ?? premium.vatPercent ?? at(c, 'plan.vat')
  const total = doc.record.aur_total_amount_charge ?? premium.totalAmountCharge ?? annual
  const planTable = (items: JsonObject[]): QuoteTableData => ({ rowKeys: items.map((item) => JSON.stringify([item.category, item.id ?? item.name, item.line])), columns: ['Category', 'Plan', 'Line', 'Provider', 'Coverage', 'Annual premium'], rows: items.map((item) => [text(item.category), text(item.name), text(item.line), provider(item.provider), text(item.coverage), money(item.annual)]) })
  const snapshots = object(q.planSnapshot)
  const benefitKeys = [['Category deductible', 'deductible'], ['Drug limit', 'drugsLimit'], ['Drug copay', 'drugsCopay'], ['Diagnostics copay', 'diagCopay'], ['Maternity limit', 'maternity'], ['Maternity copay', 'matCopay'], ['Dental', 'dental'], ['Optical', 'optical']] as const
  const company: QuoteFields = [bind('overview', 'Company Name', 'customer.quote.company'), bind('overview', 'Industry', 'customer.quote.industry'), bind('overview', 'Trade Licence', 'customer.quote.tradeLicence'), bind('overview', 'Licence Expiry', 'customer.quote.licenceExpiry'), bind('overview', 'Registration Emirate', 'customer.quote.regEmirate'), bind('overview', 'Website', 'customer.quote.website'), ...(typeof q.address === 'string' ? [bind('overview', 'Address', 'customer.quote.address')] : ['line', 'area', 'emirate', 'poBox'].map((key, i) => bind('overview', ['Address', 'Area', 'Address Emirate', 'PO Box'][i], `customer.quote.address.${key}`))), bind('overview', 'Policy Start', 'customer.quote.startDate'), bind('overview', 'Policy End', 'customer.quote.endDate')]
  const memberFields: QuoteFields = members.length ? [bind('members', 'Name', `${memberRoot}.${memberIndex}.${memberRoot === 'customer.members' ? 'fullName' : 'name'}`), ...[['Employee No.', 'employeeNo'], ['Relationship', memberRoot === 'customer.members' ? 'relationship' : 'relation'], ['Date of Birth', memberRoot === 'customer.members' ? 'dateOfBirth' : 'dob'], ['Gender', 'gender'], ['Marital Status', 'marital'], ['Nationality', 'nationality'], ['Visa Emirate', 'visaEmirate'], ['Category', 'category'], ['Member Type', 'memberType']].map(([label, key]) => bind('members', label, `${memberRoot}.${memberIndex}.${key}`)), field('Member ID', member.id)] : []
  const specifications: QuoteFields = [field('Plan code', plan.id ?? category.planId), ...[['Tier', 'tier'], ['TPA', 'tpa'], ['Network', 'network'], ['Emirates', 'emirates'], ['Annual aggregate limit', 'aal'], ['Scope', 'scope'], ['Room', 'room'], ['Plan outpatient deductible', 'opDeductible'], ['Plan factor', 'factor']].map(([label, key]) => field(label, key === 'aal' ? money(plan[key]) : key === 'emirates' && Array.isArray(plan[key]) ? plan[key].join(', ') : key === 'tpa' ? provider(plan[key]) : plan[key]))]
  const submission: QuoteFields = [field('Quote ID', q.id ?? c.brokerQuoteId ?? inquiry.inquiryNumber), field('Sequence', q.seq ?? q.sequence), field('Status', q.status ?? inquiry.status), field('Step', q.step === undefined ? undefined : `${q.step} / 5`), field('Created', q.createdAt ?? inquiry.createdOn), field('Updated', q.updatedAt), field('Generated', q.generatedAt), bind('submission', 'Declaration accepted', 'customer.quote.declaration'), field('Lines', Array.isArray(q.lines) ? q.lines.join(', ') : undefined), bind('submission', 'Emirate', 'customer.quote.regEmirate'), bind('submission', 'Previously insured', 'customer.quote.previouslyInsured'), bind('submission', 'Previous insurer', 'customer.quote.previousInsurer'), bind('submission', 'Previous policy end', 'customer.quote.previousPolicyEnd'), bind('submission', 'Sales agent', 'customer.quote.salesAgent'), bind('submission', 'Notes', 'customer.quote.notes'), field('Attachments', Array.isArray(q.attachments) ? array(q.attachments).map((a) => text(a.name)).join(', ') || 'None' : undefined)]
  // These are the actual inquiry fields, presented inline in Overview rather than a second editor card.
  const inquiryFields: QuoteFields = [bind('overview', 'Inquiry Name', 'record.aur_name'), field('Product', inquiry.productName), field('Plan', inquiry.planName), bind('overview', 'Plan Details', 'record.aur_plan_details'), bind('overview', 'Inquiry Type', 'record.aur_inquiry_type'), bind('overview', 'Inquiry Status', 'record.statuscode')]
  bind('overview', 'Underwriting Action', 'record.aur_underwriter_action_status')
  bind('overview', 'Underwriting Sub Action', 'record.aur_underwriter_sub_action')
  const model: MedicalQuoteReference = {
    reference: text(q.id ?? c.brokerQuoteId ?? inquiry.inquiryNumber), status: text(q.status ?? inquiry.status),
    annualPayable: money(total), monthlyEquivalent: money(annual === undefined ? undefined : Number(annual) / 12),
    premiumComposition: [['Net', gross, 'primary'], ['VAT', vat, 'warning'], ['ICP', icp, 'success']].map(([label, amount, tone]) => ({ label: String(label), percent: Number(annual) > 0 ? Math.round(Number(amount ?? 0) / Number(annual) * 1000) / 10 : 0, tone: tone as 'primary' | 'warning' | 'success' })),
    company: [...company, ...inquiryFields],
    contact: [field('Applicant', `${text(applicant.fullName ?? contact.name ?? inquiry.contact?.name)} · ${applicant.insured === true ? 'Insured' : applicant.insured === false ? 'Not Insured' : 'Insurance status not provided'}`), bind('overview', 'Applicant Name', 'customer.applicant.fullName'), bind('overview', 'Applicant Email', 'customer.applicant.email'), bind('overview', 'Mobile', 'customer.applicant.mobile'), bind('overview', 'Applicant Insured', 'customer.applicant.insured'), ...[['Company Contact', 'name'], ['Job Title', 'title'], ['Contact Email', 'email'], ['Contact Phone', 'phone']].map(([label, key]) => bind('overview', label, `customer.quote.contact.${key}`))].map((entry) => entry[1] !== 'Not provided' ? entry : entry[0] === 'Contact Email' || entry[0] === 'Applicant Email' ? [entry[0], text(inquiry.contact?.email), entry[2]] : entry[0] === 'Contact Phone' || entry[0] === 'Mobile' ? [entry[0], text(inquiry.contact?.phone), entry[2]] : entry[0] === 'Company Contact' || entry[0] === 'Applicant Name' ? [entry[0], text(inquiry.contact?.name), entry[2]] : entry[0] === 'Job Title' ? [entry[0], text(inquiry.contact?.subtitle), entry[2]] : entry),
    employeeSummary: [bind('overview', 'Total Employees', 'customer.quote.totalEmployees'), bind('overview', 'Eligible Employees', 'customer.quote.eligibleEmployees'), field('Estimated Members', members.length), field('Priced Members', p.members)],
    coverage: [field('Selected Plan', storedPlan.name ?? inquiry.planName), field('TPA', doc.record.aur_tpa ?? c.tpa ?? provider(plan.tpa)), field('Network', plan.network ?? inquiry.tpaNetworkLabel), field('Annual Limit', money(plan.aal)), field('Geographic Scope', plan.scope), field('Room', plan.room)],
    census: [field('Census File', at(q, 'censusFile.name')), field('File Size', at(q, 'censusFile.size') === undefined ? undefined : `${at(q, 'censusFile.size')} Bytes`), field('Eligible Employees', q.eligibleEmployees), field('Census Entries', members.length), field('Priced Members', p.members), field('MAF Count', p.mafCount)], censusSummary: `${members.length} Members`,
    censusTable: { rowKeys: members.map((m) => String(m.id ?? '')), cellBindings: members.map((_, i) => ['employeeNo', memberRoot === 'customer.members' ? 'fullName' : 'name', memberRoot === 'customer.members' ? 'relationship' : 'relation', memberRoot === 'customer.members' ? 'dateOfBirth' : 'dob', 'gender', 'marital', 'nationality', 'visaEmirate', 'category', 'memberType'].map((key) => `${memberRoot}.${i}.${key}`)), columns: ['Employee No.', 'Name', 'Relationship', 'Date of Birth', 'Gender', 'Marital Status', 'Nationality', 'Visa Emirate', 'Category', 'Member Type'], rows: members.map((m) => [m.employeeNo, m.name ?? m.fullName, m.relation ?? m.relationship, m.dob ?? m.dateOfBirth, m.gender, m.marital, m.nationality, m.visaEmirate, m.category, m.memberType].map(text)) },
    memberChoices: members.map((m, i) => ({ id: String(i), name: text(m.name ?? m.fullName) })), categoryChoices: categories.map((cat) => text(cat.letter)),
    member: { pricingKey: member.id === undefined ? undefined : String(member.id), name: text(member.name ?? member.fullName), fields: memberFields, mafVerified: member.mafStatus === 'submitted', monthlyPremium: money(number(memberRate.premium) === undefined ? undefined : Number(memberRate.premium) / 12) },
    memberPricing: { rowKeys: rows.map((r) => String(r.id ?? '')), columns: ['Member', 'Age', 'Band', 'Class', 'Role', 'MAF', 'Rate', 'Premium'], rows: rows.map((r) => [text(r.name), text(r.age), text(r.band), text(r.cls), text(r.role), text(r.maf), money(r.rate), money(r.premium)]) },
    selectedPlans: { columns: ['Category', 'Plan', 'Plan ID'], rows: storedPlans.map((pl) => [text(pl.category), text(pl.name), text(pl.id)]).sort((a, b) => Number(b[0] === selectedCategory) - Number(a[0] === selectedCategory)) },
    planSpecifications: specifications,
    benefits: categories.length ? [bind('benefits', 'Category Plan', `customer.quote.categories.${categoryIndex}.planId`), ...benefitKeys.map(([label, key]) => bind('benefits', label, `customer.quote.categories.${categoryIndex}.benefits.${key}`, text, benefitOptions.find((b) => b.id === key)?.options.map((o) => o.v))), ...Object.keys(object(category.optional)).map((key) => bind('benefits', key, `customer.quote.categories.${categoryIndex}.optional.${key}`)), bind('benefits', 'Category Emirate', `customer.quote.categories.${categoryIndex}.emirate`, text, emirates)] : [],
    finalizedPlans: planTable(array(snapshots.finalized)), generatedOptions: planTable(array(snapshots.generated)),
    calculation: [field('Product premium', money(at(c, 'product.premium'))), bind('pricing', 'Base premium', 'record.aur_base_premium', money), field('Reference subtotal', money(premium.referenceSubtotal)), field('Annual premium', money(gross)), bind('pricing', 'Network adjustment', 'customer.premium.networkAdjustmentPercent', percent), bind('pricing', 'Network adjustment amount', 'customer.premium.networkAdjustmentAmount', money), field('Network-adjusted gross premium', money(breakdown.networkAdjustedGrossPremium ?? gross)), bind('pricing', 'Plan VAT', 'customer.premium.vatPercent', percent), field('Total annual', money(annual))],
    ratingFactors: [field('Group size', at(p, 'factors.groupSize')), field('Industry', at(p, 'factors.industry')), field('MAF for all', at(p, 'factors.mafAll')), field('MAF count', p.mafCount), bind('pricing', 'Commission', 'customer.quote.commissionPct', percent), bind('pricing', 'Dependant contribution', 'customer.quote.dependantContribution.value', percent)],
    premium: [field('Gross Premium', money(gross)), field('Basmah / ICP Fee', money(icp)), field(`VAT (${text(vatPct)}%)`, money(vat)), field('Total Before Rounding', money(annual))],
    categoryPricing: { columns: ['Category', 'Emirate', 'Members', 'HSB', 'LSB', 'Base', 'Loadings', 'Load', 'Premium'], rows: pricedCategories.map((r) => [text(r.letter), text(r.emirate), text(r.members), text(r.hsb), text(r.lsb), money(r.base), money(r.loadings), text(r.load), money(r.premium)]) },
    rateTable: { columns: ['Age band', 'Role & class', 'Count', 'Premium'], rows: Object.entries(object(p.rateTable)).flatMap(([band, groups]) => Object.entries(object(groups)).map(([role, rate]) => [band, role, text(object(rate).count), money(object(rate).premium)])) },
    commission: { columns: ['Category', 'HSB', 'LSB'], rows: array(p.commission).map((r) => [text(r.letter), percent(number(r.hsb) === undefined ? undefined : Number(r.hsb) * 100), percent(number(r.lsb) === undefined ? undefined : Number(r.lsb) * 100)]) },
    submission,
    identifiers: [field('Record type', c.recordType), field('Schema version', c.schemaVersion), field('Product group', q.productGroup), field('Product ID', inquiry.productId ?? at(c, 'product.id')), field('Plan ID', inquiry.planId ?? at(c, 'plan.id')), field('Dataverse ID', inquiry.id), field('Inquiry type code', doc.record.aur_inquiry_type ?? c.inquiryType), field('TPA network code', doc.record.aur_tpa_network ?? c.tpaNetwork), field('Dataverse network adjustment', money(at(q, 'dataverseDetails.networkAdjustmentPremium')))],
    hero: [field('Policy Period (UTC)', q.startDate && q.endDate ? `${q.startDate} – ${q.endDate}` : undefined), field('Selected Plan', storedPlan.name ?? inquiry.planName), field('Priced Members', p.members), field('Quote Reference', q.id ?? c.brokerQuoteId ?? inquiry.inquiryNumber)],
  }
  if (!group) {
    model.employeeSummary = [field('People Included', premium.totalPeople), field('People Priced', premium.pricedPeople)]
    model.contact = [...model.contact, ...[['Date of Birth', 'dateOfBirth'], ['Gender', 'gender'], ['Marital Status', 'maritalStatus'], ['Salary Band', 'salaryBand'], ['Age', 'age'], ['Premium Status', 'premiumStatus'], ['Reference Premium', 'referencePremium']].filter(([, key]) => applicant[key] !== undefined).map(([label, key]) => field(label, key === 'referencePremium' ? money(applicant[key]) : applicant[key]))]
    model.coverage = [...model.coverage, ...[['Coverage Target', 'coverageTarget'], ['Visa Type', 'visaType'], ['Nationality Code', 'nationalityCode'], ['Visa Status', 'visaStatus'], ['Visa Emirate', 'visaEmirate'], ['Currency', 'currency']].filter(([, key]) => c[key] !== undefined).map(([label, key]) => field(label, c[key]))]
    model.member.fields = [...model.member.fields, ...[['Age', 'age'], ['Insured', 'insured'], ['Premium Status', 'premiumStatus'], ['Reference Premium', 'referencePremium'], ['Details Confirmed', 'saved']].filter(([, key]) => member[key] !== undefined).map(([label, key]) => field(label, key === 'referencePremium' ? money(member[key]) : member[key]))]
  }
  // Register every census cell, not only the selected member's detail fields.
  model.censusTable.cellBindings?.forEach((row) => row.forEach((key, index) => {
    if (key && group) bind('members', model.censusTable.columns[index], key)
  }))
  for (const binding of Object.values(bindings)) {
    if (binding.key.endsWith('.industry')) binding.options = industries
    if (/\.categories\.\d+\.planId$/.test(binding.key)) binding.choices = plans.map((plan) => ({ value: plan.id, label: plan.name }))
    if (binding.key.endsWith('.gender')) binding.options = ['Male', 'Female']
    if (binding.key.endsWith('.memberType')) binding.options = ['HSB', 'LSB']
    if (binding.key.endsWith('.marital')) binding.options = ['Single', 'Married']
    if (/\.(relation|relationship)$/.test(binding.key)) binding.options = ['Employee', 'Spouse', 'Child']
    if (binding.key.endsWith('.category')) binding.options = categories.map((cat) => String(cat.letter))
  }
  return { quote: model, bindings, group }
}
