import assert from 'node:assert/strict'
import fs from 'node:fs'
import { build } from 'esbuild'

const bundle = await build({
  stdin: { contents: `export * from './src/features/inquiry-detail/utils/inquiryForm'; export * from './src/features/inquiry-detail/utils/inquiryActions'; export * from './src/features/inquiry-detail/data/medicalQuote.sample'; export * from './src/features/inquiry-detail/utils/medicalPlanOptions'`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const { buildFormState, buildInquirySavePayload, medicalQuoteSample, inquiryStatusValueForDisposition, canApplyConsequence, medicalPlanOptions, monthlyPlanPremium } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)

const options = {
  products: [{ id: 'product-live', name: 'Health Insurance' }], plans: [{ id: 'plan-live', name: 'Live plan' }], brokers: [],
  inquiryTypes: [{ value: 1, label: 'New' }], inquiryStatuses: [{ value: 751820006, label: 'Inquiry Created' }],
  coverTypes: [], paymentTerms: [{ value: 751820000, label: 'Annual' }],
}
const inquiry = {
  name: 'Live inquiry', productId: 'product-live', productName: 'Health Insurance', planId: 'plan-live', planName: 'Live plan',
  inquiryType: 'New', inquiryTypeValue: 0, status: 'Inquiry Created', inquiryStatusValue: 751820006,
  contactName: 'Live contact', coverType: '', riskDescription: 'Existing assessment', aiSummary: '',
  planDetails: 'Existing benefits', territorialScope: 'UAE', totalCharge: 4200, grossPremium: 4000, fee: 10,
  paymentTerm: 'Annual', underwriterActionStatus: 0, underwriterSubAction: null,
}
const form = buildFormState(inquiry, options)
assert.equal(form.inquiryType, '0', 'Choice code zero must survive form initialization')
assert.equal(form.underwriterActionStatus, '0')
assert.equal(form.underwriterSubAction, '')
assert.equal(form.productId, 'product-live')
assert.equal(form.planId, 'plan-live')
assert.equal(form.premiumToBeCharged, '4200')
const payload = buildInquirySavePayload(form)
assert.equal(payload.inquiryType, 0)
assert.equal(payload.inquiryStatus, 751820006)
assert.equal(payload.productId, 'product-live')
assert.equal(payload.planId, 'plan-live')
assert.equal(payload.premiumToBeCharged, 4200, 'Reference sample premiums must never enter the save payload')
assert.equal(payload.grossPremium, 4000)
assert.equal(payload.fee, 10)
assert.equal(payload.planDetails, 'Existing benefits')
assert.equal(payload.riskDescription, 'Existing assessment')
assert.equal('customerData' in payload, false, 'Inquiry editing must not replace the submitted customer JSON')
assert.equal('underwriterActionStatus' in payload, false, 'Underwriting action uses its existing dedicated save path')
const overridden = buildInquirySavePayload(form, { inquiryStatus: 751820011, riskScore: 75 })
assert.equal(overridden.inquiryStatus, 751820011)
assert.equal(overridden.riskScore, 75)
assert.equal(inquiryStatusValueForDisposition('Decline'), 751820011)
assert.equal(inquiryStatusValueForDisposition('RefertoUnderwriter'), 751820010)
assert.equal(inquiryStatusValueForDisposition('EscalatetoHeadofAviation'), 751820013)
assert.equal(canApplyConsequence('Rating', 'Add'), false)
assert.equal(canApplyConsequence('Case Control', 'Decline'), true)
assert.equal(medicalQuoteSample.generatedOptions.rows.length, 6)
assert.equal(medicalQuoteSample.censusTable.rows[0][1], 'Rajesh Kumar')
assert.equal(medicalQuoteSample.annualPayable, 'AED 6,846.00')
assert.equal(JSON.stringify(payload).includes(medicalQuoteSample.reference), false)

const beforeComparison = JSON.stringify(medicalQuoteSample)
const comparison = medicalPlanOptions(medicalQuoteSample)
assert.deepEqual(comparison.options.map((option) => option.name), ['Essential', 'Plan3 RN2', 'Advantage Silver', 'Advantage Gold', 'Premier', 'Plan1 GN+'])
assert.equal(comparison.options.filter((option) => option.provider === 'NAS').length, 2)
assert.equal(comparison.options.filter((option) => option.provider === 'GlobeMed').length, 2)
assert.equal(comparison.options.filter((option) => option.provider === 'Nextcare').length, 2)
assert.deepEqual(comparison.options.filter((option) => option.finalized).map((option) => option.name), ['Advantage Silver'])
assert.equal(comparison.finalized[0].premium, 6483.09)
assert.match(monthlyPlanPremium(comparison.finalized[0].premium), /540\.26/)
assert.equal(monthlyPlanPremium(null), 'Not provided')
assert.equal(JSON.stringify(medicalQuoteSample), beforeComparison, 'Sorting comparison options must not mutate the reference quote')
assert.equal(medicalPlanOptions({ ...medicalQuoteSample, finalizedPlans: { ...medicalQuoteSample.finalizedPlans, rows: [] } }).options.some((option) => option.finalized), false, 'A display suffix must not finalize a plan without a matching finalized record')
const unknownPremium = { ...medicalQuoteSample.generatedOptions, rows: [['B', 'Unknown amount', 'Medical', 'NAS', 'Network', 'Not provided']] }
assert.equal(medicalPlanOptions({ ...medicalQuoteSample, generatedOptions: unknownPremium }).options[0].premium, null, 'Missing premiums must not become zero-price options')

// The demo fixture must remain in the presentation layer.
for (const name of fs.readdirSync('src/services')) {
  if (name.endsWith('.ts')) assert.doesNotMatch(fs.readFileSync(`src/services/${name}`, 'utf8'), /medicalQuoteSample|medicalQuote\.sample/)
}
console.log('Inquiry workspace: form mappings, choice/disposition codes, sample isolation, provider groups, price ordering, and finalized-plan matching passed.')
