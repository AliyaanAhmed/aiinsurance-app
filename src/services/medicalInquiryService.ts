import { Aur_quotesesService } from '../generated/services/Aur_quotesesService'
import { Aur_plansService } from '../generated/services/Aur_plansService'
import { getPlan } from '../features/inquiry-detail/data/medicalRatingCatalog'
import { buildBrokerAiSnapshot } from '../features/inquiry-detail/utils/medicalAiSnapshot.generated'
import { buildMedicalCensusDownload } from '../features/inquiry-detail/utils/medicalCensusDownload'
import { array, at, object, parseMedicalCustomer, put, type JsonObject, type MedicalDocument } from '../features/inquiry-detail/utils/medicalWorkspace'
import { recalculateMedical, synchronizeMedicalMirrors, validateMedicalValue } from '../features/inquiry-detail/utils/medicalRecalculation'

export type MedicalChange = { key: string; value: unknown }

export async function getMedicalCensusDownload(id: string) {
  const result = await Aur_quotesesService.get(id, { select: ['aur_customer_data'] })
  if (!result.data) throw new Error('The saved inquiry could not be loaded. Please retry the download.')
  const raw = (result.data as unknown as JsonObject).aur_customer_data
  return buildMedicalCensusDownload(parseMedicalCustomer(typeof raw === 'string' ? raw : undefined))
}
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** Merge touched fields into a freshly read record; unknown customer JSON is preserved. */
export function mergeMedicalChanges(baseline: MedicalDocument, latest: MedicalDocument, changes: readonly MedicalChange[]) {
  const next = structuredClone(latest)
  for (const { key, value } of changes) {
    if (/(__proto__|prototype|constructor)/.test(key) || !/^(record\.(aur_name|aur_plan_details|aur_inquiry_type|statuscode|aur_base_premium|aur_underwriter_action_status|aur_underwriter_sub_action)|customer\.(applicant\.(fullName|email|mobile|insured)|premium\.(networkAdjustmentPercent|networkAdjustmentAmount|vatPercent)|quote\.(company|industry|tradeLicence|licenceExpiry|regEmirate|website|totalEmployees|eligibleEmployees|startDate|endDate|declaration|previouslyInsured|previousInsurer|previousPolicyEnd|salesAgent|notes|commissionPct|dependantContribution\.value|address(?:\.(line|area|emirate|poBox))?|contact\.(name|title|email|phone)|categories\.\d+\.(planId|emirate|benefits\.[\w]+|optional\.[\w]+)|census\.\d+(?:\.(name|employeeNo|relation|dob|gender|marital|nationality|visaEmirate|category|memberType)|))|members\.\d+(?:\.(fullName|name|employeeNo|relationship|relation|dateOfBirth|dob|gender|marital|nationality|visaEmirate|category|memberType)|)))$/.test(key)) throw new Error(`This field has no supported medical save mapping: ${key}`)
    if (key.startsWith('customer.') && latest.customer.recordType !== 'BrokerGroupQuote') throw new Error('This record does not contain a supported group medical quote. Its customer data was left unchanged.')
    if (!same(at(baseline, key), at(latest, key))) throw new Error('A field you edited changed on the server. Reload the inquiry before saving so that the newer value is preserved.')
    const row = /^(customer\.(?:quote\.(?:census|categories)|members)\.\d+)\./.exec(key)?.[1]
    if (row && (!same(at(baseline, `${row}.id`), at(latest, `${row}.id`)) || !same(at(baseline, `${row}.letter`), at(latest, `${row}.letter`)))) throw new Error('The member or category order changed on the server. Reload before saving.')
    if (row && at(baseline, `${row}.id`) === undefined && at(baseline, `${row}.letter`) === undefined && !same(at(baseline, row), at(latest, row))) throw new Error('A member without a stable ID changed on the server. Reload before saving.')
    validateMedicalValue(key, value)
    put(next, key, value)
  }
  const keys = changes.map((change) => change.key)
  synchronizeMedicalMirrors(next, keys)
  recalculateMedical(next, keys)
  return next
}

export async function saveMedicalInquiry(id: string, baseline: MedicalDocument, changes: readonly MedicalChange[]) {
  if (!changes.length) return baseline
  const result = await Aur_quotesesService.get(id)
  if (!result.data) throw new Error('The inquiry could not be loaded. Your edits have not been saved.')
  const record = result.data as unknown as JsonObject
  const latest: MedicalDocument = { record, customer: parseMedicalCustomer(typeof record.aur_customer_data === 'string' ? record.aur_customer_data : undefined) }
  const next = mergeMedicalChanges(baseline, latest, changes)
  const planChanges = changes.filter((change) => /^customer\.quote\.categories\.\d+\.planId$/.test(change.key))
  for (const change of planChanges) {
    const catalogPlan = getPlan(String(change.value))
    if (!catalogPlan) throw new Error('The selected plan is not in the medical catalogue.')
    const productId = String(record._aur_product_value ?? at(next.customer, 'product.id') ?? '')
    const matches = await Aur_plansService.getAll({ filter: `_aur_product_value eq ${productId} and aur_name eq '${catalogPlan.name.replace(/'/g, "''")}'` })
    if (matches.data?.length !== 1) throw new Error(`The plan ${catalogPlan.name} does not have a unique Dataverse record for this product.`)
    const plan = matches.data[0], index = Number(change.key.split('.')[3]), category = array(at(next.customer, 'quote.categories'))[index]
    const selected = { category: category.letter, id: plan.aur_planid, name: plan.aur_name }
    for (const path of ['selectedPlans', 'quote.dataverseDetails.plans']) {
      const items = array(at(next.customer, path))
      const position = items.findIndex((item) => item.category === category.letter)
      if (position >= 0) items[position] = { ...items[position], ...selected }; else items.push(selected)
      put(next.customer, path, items)
    }
    if (index === 0) { next.customer.plan = { ...object(next.customer.plan), id: plan.aur_planid, name: plan.aur_name }; next.record._aur_plan_value = plan.aur_planid }
    const finalized = array(at(next.customer, 'quote.planSnapshot.finalized'))
    const priced = array(at(next.customer, 'quote.pricing.categories')).find((cat) => cat.letter === category.letter)
    const option = { id: catalogPlan.id, category: category.letter, name: catalogPlan.name, line: 'Medical', provider: catalogPlan.tpa === 'nas' ? 'NAS' : catalogPlan.tpa === 'nextcare' ? 'Nextcare' : 'GlobeMed', coverage: catalogPlan.network, annual: priced?.premium ?? null }
    const position = finalized.findIndex((item) => item.category === category.letter && String(item.line).toLowerCase() === 'medical')
    if (position >= 0) finalized[position] = { ...finalized[position], ...option }; else finalized.push(option)
    put(next.customer, 'quote.planSnapshot.finalized', finalized)
  }
  const patch: JsonObject = {}
  if (changes.some((change) => change.key.startsWith('customer.')) && next.customer.recordType === 'BrokerGroupQuote' && object(next.customer.quote).pricing) next.customer.aiSnapshot = buildBrokerAiSnapshot(next.customer.quote)
  for (const [key, value] of Object.entries(next.record)) if (!key.startsWith('_') && !same(value, latest.record[key])) patch[key] = value
  if (next.record._aur_plan_value !== latest.record._aur_plan_value) patch['aur_plan@odata.bind'] = `/aur_plans(${next.record._aur_plan_value})`
  if (!same(next.customer, latest.customer)) {
    put(next.customer, 'quote.updatedAt', new Date().toISOString())
    patch.aur_customer_data = JSON.stringify(next.customer)
  }
  if (Object.keys(patch).length) {
    const saved = await Aur_quotesesService.update(id, patch as never)
    if ('success' in saved && saved.success === false) throw new Error('Dataverse rejected the save. Your edits are still available; retry after resolving the backend error.')
  }
  return next
}
