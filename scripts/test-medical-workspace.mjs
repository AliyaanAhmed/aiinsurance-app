import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { buildBrokerAiSnapshot } from '../src/features/inquiry-detail/utils/medicalAiSnapshot.generated.js'

// SDK doubles ensure these checks cannot read or mutate a real Dataverse record.
const sdk = {
  name: 'medical-sdk-double', setup(build) {
    build.onResolve({ filter: /generated\/services\/Aur_(quoteses|plans)Service/ }, (args) => ({ path: args.path, namespace: 'medical-sdk-double' }))
    build.onLoad({ filter: /.*/, namespace: 'medical-sdk-double' }, ({ path }) => ({ contents: path.includes('Aur_plansService')
      ? 'export const Aur_plansService={getAll:async()=>({data:globalThis.__medicalPlans})}'
      : 'export const Aur_quotesesService={get:async()=>({data:globalThis.__medicalRecord}),update:async(id,patch)=>{globalThis.__medicalWrites.push({id,patch});return {success:!globalThis.__medicalReject}}}', loader: 'js' }))
  },
}
const bundle = await build({ stdin: { contents: `export * from './src/features/inquiry-detail/utils/medicalCensusDownload'; export * from './src/features/inquiry-detail/utils/medicalWorkspace'; export * from './src/features/inquiry-detail/utils/medicalRecalculation'; export * from './src/services/medicalInquiryService'; export * from './src/features/inquiry-detail/utils/medicalPlanOptions';`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', write: false, plugins: [sdk] })
const { buildMedicalCensusDownload, getMedicalCensusDownload, buildMedicalWorkspace, medicalDocument, recalculateMedical, mergeMedicalChanges, saveMedicalInquiry, at, put, medicalPlanOptions } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)
const customer = {
  schemaVersion: 1, recordType: 'BrokerGroupQuote', brokerQuoteId: 'GROUP-17', untouched: { nested: 'preserve' },
  product: { id: '11111111-1111-1111-1111-111111111111', name: 'Health Insurance', premium: 1 },
  plan: { id: '22222222-2222-2222-2222-222222222222', name: 'Advantage Silver', vat: 5 },
  selectedPlans: [{ category: 'A', id: '22222222-2222-2222-2222-222222222222', name: 'Advantage Silver' }],
  applicant: { fullName: 'Applicant One', insured: false, email: 'applicant@example.test', mobile: '100' },
  members: [{ id: 'm1', retainedOnlyInMirror: 'preserve' }, { id: 'm2' }],
  premium: { vatPercent: 5, networkAdjustmentPercent: 10, networkAdjustmentAmount: 120 },
  quote: {
    id: 'GROUP-17', seq: 17, company: 'Actual Company', contact: { name: 'Contact One', email: 'contact@example.test' },
    industry: 'Educational Institutes', startDate: '2026-12-31T00:00:00.000Z', endDate: '2027-12-30T00:00:00.000Z',
    commissionPct: 28, status: 'submitted', step: 5, declaration: true,
    categories: [{ letter: 'A', planId: 'nas-silver', emirate: 'Dubai', benefits: {}, optional: {} }],
    census: [
      { id: 'm1', employeeNo: 'E1', name: 'Same Name', dob: '14-03-1984', gender: 'Male', marital: 'Married', category: 'A', memberType: 'HSB', relation: 'Employee' },
      { id: 'm2', employeeNo: 'E2', name: 'Same Name', dob: '01-01-2000', gender: 'Female', marital: 'Single', category: 'A', memberType: 'LSB', relation: 'Spouse' },
    ],
    planSnapshot: {
      generated: [{ id: 'nas-silver', category: 'A', line: 'Medical', name: 'Advantage Silver', provider: 'NAS', coverage: 'NAS Silver' }],
      finalized: [{ id: 'nas-silver', category: 'A', line: 'Medical', name: 'Advantage Silver', provider: 'NAS', coverage: 'NAS Silver' }],
    },
    pricing: null,
  },
}
const inquiry = { id: '33333333-3333-3333-3333-333333333333', name: 'Group medical quote - Actual Company', inquiryNumber: 'INQ-17', productName: 'Health Insurance', productId: customer.product.id, planId: customer.plan.id, planName: customer.plan.name, inquiryTypeValue: 1, inquiryStatusValue: 751820006, basePremium: 1, grossPremium: 0, totalCharge: 0, planDetails: 'Live description', customerData: JSON.stringify(customer), quotes: [], quoteDetails: [] }
const baseline = medicalDocument(inquiry)
recalculateMedical(baseline, ['customer.quote.industry'])
assert.ok(Math.abs(baseline.customer.quote.pricing.memberRows[0].premium - 6483.092) < .00001, 'Rating matches the actual broker factors')
assert.equal(baseline.customer.quote.pricing.icpFee, 74)
assert.equal(baseline.customer.quote.pricing.commission[0].hsb, .28)
assert.equal(baseline.customer.quote.pricing.commission[0].lsb, .14)
assert.equal(baseline.record.aur_total_amount_charge, Math.round(baseline.customer.quote.pricing.total))
const live = buildMedicalWorkspace(inquiry, baseline, 1)
const ai = buildBrokerAiSnapshot(baseline.customer.quote)
assert.equal(ai.schemaVersion, 1)
assert.equal(ai.source, 'health-insurance/broker-portal')
for (const section of ['overview', 'members', 'benefits', 'compare', 'pricing']) assert.ok(ai[section], `AI ${section} must be present`)
assert.equal(ai.overview.quoteSummary.status, 'ready')
assert.ok(ai.overview.quoteSummary.data.join(' ').includes('Actual Company'))
assert.equal(ai.members.censusSummary.status, 'ready')
assert.equal(ai.members.censusSummary.data.headline, '2 lives · 1 employees · 1 dependants')
assert.equal(ai.pricing.premiumAnalysis.status, 'ready')
assert.equal(ai.benefits.planSuggestions[0].category, 'A')
const datedAi = buildBrokerAiSnapshot({ ...baseline.customer.quote, startDate: new Date(baseline.customer.quote.startDate) })
assert.deepEqual(datedAi.overview.quoteSummary, ai.overview.quoteSummary, 'Date objects and serialized dates produce the same source summary')
assert.ok(!JSON.stringify(ai).includes('Clements'), 'AI summaries must use this inquiry, not fixture customer data')
assert.equal(live.quote.reference, 'GROUP-17')
assert.equal(live.quote.submission.find(([label]) => label === 'Sequence')[1], '17')
assert.equal(live.quote.company.find(([label]) => label === 'Company Name')[1], 'Actual Company')
assert.equal(live.quote.memberChoices.length, 2)
assert.equal(live.quote.member.pricingKey, 'm2', 'Duplicate names remain distinct by stored member ID')
assert.deepEqual(live.quote.memberPricing.rowKeys, ['m1', 'm2'])
assert.equal(live.quote.censusTable.rows.length, 2)
assert.equal(medicalPlanOptions(live.quote).options[0].finalized, true)
assert.ok(!JSON.stringify(live.quote).includes('Clements'))
const latest = structuredClone(baseline)
latest.customer.untouched.serverChange = 'new'
const edited = mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.census.1.name', value: 'Updated Member' }])
assert.equal(edited.customer.quote.census[1].name, 'Updated Member')
assert.equal(edited.customer.members[1].fullName, 'Updated Member')
assert.equal(edited.customer.members[0].retainedOnlyInMirror, 'preserve')
assert.equal(edited.customer.untouched.serverChange, 'new')
assert.equal(baseline.customer.quote.census[1].name, 'Same Name', 'Drafts cannot mutate the baseline')
const note = mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.notes', value: 'Saved notes' }])
assert.deepEqual(note.customer.quote.pricing, baseline.customer.quote.pricing, 'Saving notes must not re-rate historical prices')
const vat = mergeMedicalChanges(baseline, latest, [{ key: 'customer.premium.vatPercent', value: 0 }])
assert.equal(vat.customer.premium.vatAmount, 0, 'Explicit zero VAT must survive')
const adjustment = mergeMedicalChanges(baseline, latest, [{ key: 'customer.premium.networkAdjustmentAmount', value: 999 }])
assert.equal(adjustment.customer.premium.grossPremium, baseline.customer.premium.grossPremium, 'Informational network adjustment must not be charged twice')
const repriced = mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.categories.0.benefits.dental', value: 'AED 5,000, 10% co-pay' }])
assert.ok(Math.abs(repriced.customer.quote.pricing.premium / baseline.customer.quote.pricing.premium - 1.07) < .00001)
assert.equal(medicalPlanOptions(buildMedicalWorkspace(inquiry, repriced).quote).options[0].finalized, true, 'Plan identity survives different quoted and finalized premiums')
const conflict = structuredClone(latest); conflict.customer.quote.company = 'Server company'
assert.throws(() => mergeMedicalChanges(baseline, conflict, [{ key: 'customer.quote.company', value: 'My company' }]), /changed on the server/)
assert.throws(() => mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.census.0.dob', value: '31-02-1984' }]), /valid date/)
assert.throws(() => mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.startDate', value: '2026-02-31' }]), /valid date/)
assert.throws(() => mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.endDate', value: '2020-01-01' }]), /Policy end/)
assert.throws(() => mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.census.0.category', value: 'Z' }]), /existing plan category/)
assert.throws(() => mergeMedicalChanges(baseline, latest, [{ key: 'customer.premium.vatPercent', value: -1 }]), /non-negative/)
assert.throws(() => mergeMedicalChanges(baseline, latest, [{ key: 'customer.quote.company.__proto__.bad', value: 'x' }]), /supported medical save mapping/)
assert.throws(() => medicalDocument({ ...inquiry, customerData: '{broken' }), /valid JSON object/)
const empty = buildMedicalWorkspace({ ...inquiry, customerData: '', contact: { id: 'c', name: 'Linked Contact', email: 'linked@example.test' } }, medicalDocument({ ...inquiry, customerData: '' }))
assert.equal(empty.quote.censusTable.rows.length, 0)
assert.equal(empty.quote.contact.find(([label]) => label === 'Contact Email')[1], 'linked@example.test')
assert.equal(empty.quote.company.find(([label]) => label === 'Company Name')[1], 'Not provided')
const aliases = structuredClone(baseline)
aliases.customer.members = aliases.customer.quote.census.map((m) => ({ ...m, fullName: m.name, dateOfBirth: m.dob, relationship: m.relation }))
delete aliases.customer.quote.census
const aliasView = buildMedicalWorkspace(inquiry, aliases, 1)
assert.equal(aliasView.quote.member.fields.find(([label]) => label === 'Name')[2], 'customer.members.1.fullName')
const aliasEdit = mergeMedicalChanges(aliases, aliases, [{ key: 'customer.members.1.fullName', value: 'Changed Alias' }])
assert.equal(at(aliasEdit, 'customer.quote.census.1.name'), 'Changed Alias')
assert.equal(at(aliasEdit, 'customer.members.1.name'), 'Changed Alias')
assert.equal(buildMedicalWorkspace(inquiry, aliasEdit, 1).quote.member.name, 'Changed Alias')
const individual = medicalDocument({ ...inquiry, customerData: JSON.stringify({ applicant: { fullName: 'Individual Applicant' }, members: [{ id: 'd1', confirmedDetails: { fullName: 'Confirmed Dependant', dateOfBirth: '2000-01-01', gender: 'Female' } }], premium: { totalPeople: 2, pricedPeople: 2, totalAmountCharge: 100 }, visaEmirate: 'Dubai' }) })
const individualView = buildMedicalWorkspace(inquiry, individual)
assert.equal(individualView.quote.member.name, 'Confirmed Dependant')
assert.equal(individualView.quote.member.fields.find(([label]) => label === 'Date of Birth')[1], '2000-01-01')
assert.equal(individualView.quote.employeeSummary[0][1], '2')
const broker = { ...inquiry, account: { accountType: 751820000, customerProfile: { company: 'Broker must not be company' } } }
assert.equal(buildMedicalWorkspace(broker, { ...baseline, customer: { ...baseline.customer, quote: { ...baseline.customer.quote, company: undefined } } }).quote.company[0][1], 'Not provided')
globalThis.__medicalRecord = { ...latest.record, aur_customer_data: JSON.stringify(latest.customer), _aur_product_value: customer.product.id, _aur_plan_value: customer.plan.id }
globalThis.__medicalWrites = []
await saveMedicalInquiry(inquiry.id, baseline, [{ key: 'customer.quote.notes', value: 'Backend patch test' }])
assert.deepEqual(Object.keys(globalThis.__medicalWrites[0].patch), ['aur_customer_data'], 'Notes save must not overwrite unrelated inquiry columns')
assert.equal(JSON.parse(globalThis.__medicalWrites[0].patch.aur_customer_data).untouched.serverChange, 'new')
assert.equal(JSON.parse(globalThis.__medicalWrites[0].patch.aur_customer_data).aiSnapshot.source, 'health-insurance/broker-portal', 'Saving a legacy quote persists its AI snapshot')
assert.equal(globalThis.__medicalWrites.length, 1)
globalThis.__medicalPlans = [{ aur_planid: '44444444-4444-4444-4444-444444444444', aur_name: 'Advantage Gold' }]
const changedPlan = await saveMedicalInquiry(inquiry.id, baseline, [{ key: 'customer.quote.categories.0.planId', value: 'nas-gold' }])
assert.equal(at(changedPlan.customer, 'plan.id'), globalThis.__medicalPlans[0].aur_planid)
assert.equal(changedPlan.customer.selectedPlans[0].id, globalThis.__medicalPlans[0].aur_planid)
assert.equal(at(changedPlan.customer, 'quote.planSnapshot.finalized.0.name'), 'Advantage Gold')
assert.ok(JSON.stringify(changedPlan.customer.aiSnapshot.overview.quoteSummary).includes('Advantage Gold'), 'Saved AI follows the updated plan')
assert.equal(globalThis.__medicalWrites[1].patch['aur_plan@odata.bind'], '/aur_plans(44444444-4444-4444-4444-444444444444)')
globalThis.__medicalPlans = []
await assert.rejects(saveMedicalInquiry(inquiry.id, baseline, [{ key: 'customer.quote.categories.0.planId', value: 'nas-gold' }]), /unique Dataverse record/)
assert.equal(globalThis.__medicalWrites.length, 2, 'An unresolved plan must not write anything')
await saveMedicalInquiry(inquiry.id, baseline, [{ key: 'record.aur_underwriter_action_status', value: 751820000 }])
assert.deepEqual(Object.keys(globalThis.__medicalWrites.at(-1).patch), ['aur_underwriter_action_status'], 'An action edit must not overwrite the customer snapshot or premiums')
globalThis.__medicalReject = true
await assert.rejects(saveMedicalInquiry(inquiry.id, baseline, [{ key: 'customer.quote.notes', value: 'Rejected' }]), /rejected the save/)
const copied = structuredClone(baseline); put(copied, 'customer.quote.census.0.name', 'Copy only')
assert.notEqual(at(copied, 'customer.quote.census.0.name'), at(baseline, 'customer.quote.census.0.name'))
console.log('Medical workspace: live mapping, all members, identity, rating, mirrors, zero values, unknown-data preservation, conflict/validation guards, minimal patches, plan lookups and SDK rejection checks passed.')

const csvCustomer = structuredClone(baseline.customer)
csvCustomer.quote.censusFile = { name: 'uploaded-census.csv', size: 217 }
csvCustomer.quote.census[0].name = 'Member, "Quoted"\nSecond line'
csvCustomer.quote.census[1].employeeNo = '=HYPERLINK("bad")'
csvCustomer.quote.census[1].nationality = '??'
const csv = buildMedicalCensusDownload(csvCustomer)
assert.equal(csv.filename, 'uploaded-census.csv')
assert.ok(csv.content.startsWith('\uFEFF"Employee No","Employee Name","Relation","Date of Birth (DD-MM-YYYY)"'))
assert.ok(csv.content.includes('"Member, ""Quoted""\nSecond line"'))
assert.ok(csv.content.includes('"\'=HYPERLINK(""bad"")"'))
assert.ok(csv.content.includes('??'))
assert.ok(csv.content.includes('"14-03-1984"'))
assert.ok(csv.content.endsWith('\r\n'))
assert.equal(buildMedicalCensusDownload({ quote: { censusFile: { name: '../members.xlsx' }, census: [{ name: 'Live Row' }] } }).filename, 'members.csv')
assert.ok(buildMedicalCensusDownload({ members: [{ fullName: 'Dependent', dateOfBirth: '2000-01-02', relationship: 'Child' }] }).content.includes('"02-01-2000"'))
assert.throws(() => buildMedicalCensusDownload({ quote: { censusFile: { name: 'metadata-only.csv' } } }), /No saved census members/)
globalThis.__medicalRecord.aur_customer_data = JSON.stringify(csvCustomer)
assert.equal((await getMedicalCensusDownload(inquiry.id)).content, csv.content, 'Download must fetch the current backend record')
assert.equal(globalThis.__medicalWrites.length, 4, 'Downloads must not write backend records')
console.log('Census CSV: backend read, saved filename and rows, aliases, dates, UTF-8, CSV escaping, spreadsheet safety and missing-data checks passed.')
