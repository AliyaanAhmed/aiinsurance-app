import type { MedicalQuoteReference } from '../types/medicalQuote'

/** User-authorized demo data transcribed from medical_inquiry_details_quote_workspace.html.
 * Keep this fixture separate from live inquiry state and all save payloads.
 */
export const medicalQuoteSample: MedicalQuoteReference = {
  reference: 'OR-SME-DS2-1226-182-000028',
  status: 'Submitted',
  annualPayable: 'AED 6,846.00',
  monthlyEquivalent: 'AED 570.51',
  premiumComposition: [
    { label: 'Net', percent: 94.7, tone: 'primary' },
    { label: 'VAT', percent: 4.8, tone: 'warning' },
    { label: 'ICP', percent: 0.5, tone: 'success' },
  ],
  hero: [
    ['Policy Period (UTC)', '31 Dec 2026 – 30 Dec 2027'],
    ['Selected Plan', 'Advantage Silver (NAS Silver)'],
    ['Priced Members', '1 Member · 1 Category (A)'],
    ['Quote Reference', 'OR-SME-DS2-1226-182-000028'],
  ],
  company: [
    ['Company Name', 'Clements and Booker Trading'], ['Industry', 'Educational Institutes'],
    ['Trade Licence', '856'], ['Licence Expiry', 'Not provided'],
    ['Registration Emirate', 'Dubai'], ['Website', 'https://www.kywepa.co'],
    ['Address', 'Quasi et duis quia l, Dolor et est consec, Dubai'], ['PO Box', 'PO Box 963'],
  ],
  contact: [
    ['Applicant', 'Jessica Skinner · Not Insured'], ['Applicant Email', 'lapa@mailinator.com'],
    ['Mobile', '+971 50 123 4567'], ['Company Contact', 'Jessica Skinner'],
    ['Job Title', 'Sapiente eos volupta'], ['Contact Email', 'lapa@mailinator.com'],
    ['Contact Phone', '+971 50 123 4567'],
  ],
  employeeSummary: [['Total Employees', '81'], ['Eligible Employees', '2'], ['Estimated Members', '1'], ['Priced Members', '1']],
  coverage: [['Selected Plan', 'Advantage Silver'], ['TPA', 'NAS'], ['Network', 'NAS Silver'], ['Annual Limit', 'AED 750,000.00'], ['Geographic Scope', 'MENA'], ['Room', 'Semi-Private']],
  census: [['Census File', 'census-template.csv'], ['File Size', '217 Bytes'], ['Eligible Employees', '2'], ['Census Entries', '1'], ['Priced Members', '1'], ['MAF Count', '1']],
  censusSummary: '1 Active Member · Dubai HSB',
  censusTable: {
    columns: ['Employee No.', 'Name', 'Relationship', 'Category', 'Type', 'Visa Emirate'],
    rows: [['E001', 'Rajesh Kumar', 'Employee', 'A', 'HSB', 'Dubai']],
  },
  member: { name: 'Rajesh Kumar', mafVerified: true, monthlyPremium: 'AED 540.26', fields: [
    ['Employee No.', 'E001'], ['Member ID', 'csv0'], ['Relationship', 'Employee'],
    ['Date of Birth', '14-03-1984'], ['Gender', 'Male'], ['Marital Status', 'Married'],
    ['Nationality', 'INDIA'], ['Visa Emirate', 'Dubai'], ['Category', 'A'], ['Member Type', 'HSB'],
  ] },
  memberPricing: {
    columns: ['Member', 'Age', 'Band', 'Class', 'Role', 'MAF', 'Rate', 'Premium'],
    rows: [['Rajesh Kumar', '42', '36–45', 'Male', 'Employee', 'Yes', 'AED 6,483.09', 'AED 6,483.09']],
  },
  selectedPlans: { columns: ['Category', 'Plan', 'Plan ID'], rows: [['A', 'Advantage Silver', 'b672e5d0-4cc4-4b9d-8aee-82737b92ec25']] },
  planSpecifications: [
    ['Plan code', 'nas-silver'], ['Tier', 'Enhanced'], ['TPA', 'nas'], ['Network', 'NAS Silver'],
    ['Emirates', 'Dubai, Northern Emirates'], ['Annual aggregate limit', 'AED 750,000.00'],
    ['Scope', 'MENA'], ['Room', 'Semi-private'], ['Plan outpatient deductible', '20% max AED 75'], ['Plan factor', '0.98'],
  ],
  benefits: [
    ['Category deductible', '20% max AED 50'], ['Drug limit', 'AED 10,000'], ['Drug copay', '10%'],
    ['Diagnostics copay', '10%'], ['Maternity limit', 'AED 20,000'], ['Maternity copay', '10%'],
    ['Dental', 'Not covered'], ['Optical', 'Not covered'], ['Optional benefits', 'None'],
  ],
  finalizedPlans: {
    columns: ['Category', 'Plan', 'Line', 'Provider', 'Coverage', 'Annual premium'],
    rows: [['A', 'Advantage Silver', 'Medical', 'NAS', 'NAS Silver', 'AED 6,483.09']],
  },
  generatedOptions: {
    columns: ['Category', 'Plan', 'Line', 'Provider', 'Coverage', 'Annual premium'],
    rows: [
      ['A', 'Plan1 GN+', 'Medical', 'Nextcare', 'Nextcare GN+', 'AED 9,592.33'],
      ['A', 'Plan3 RN2', 'Medical', 'Nextcare', 'Nextcare RN2 (clinics only for OP)', 'AED 5,424.63'],
      ['A', 'Advantage Gold', 'Medical', 'NAS', 'NAS Gold', 'AED 7,938.48'],
      ['A', 'Advantage Silver · Finalized', 'Medical', 'NAS', 'NAS Silver', 'AED 6,483.09'],
      ['A', 'Premier', 'Medical', 'GlobeMed', 'GlobeMed Premier', 'AED 8,600.02'],
      ['A', 'Essential', 'Medical', 'GlobeMed', 'GlobeMed Essential', 'AED 3,638.47'],
    ],
  },
  calculation: [
    ['Product premium', 'AED 1.00'], ['Base premium', 'AED 1.00'], ['Reference subtotal', 'AED 6,483.09'],
    ['Annual premium', 'AED 6,483.09'], ['Network adjustment', '10%'], ['Network adjustment amount', 'AED 120.00'],
    ['Network-adjusted gross premium', 'AED 6,483.09'], ['Plan VAT', '5%'], ['Total annual', 'AED 6,846.10'],
  ],
  ratingFactors: [['Group size', '1.1'], ['Industry', '0.97'], ['MAF for all', 'Yes'], ['MAF count', '1'], ['Commission', '28%'], ['Dependant contribution', '0%']],
  premium: [['Gross Premium', 'AED 6,483.09'], ['Basmah / ICP Fee', 'AED 37.00'], ['VAT (5%)', 'AED 326.00'], ['Total Before Rounding', 'AED 6,846.10']],
  categoryPricing: {
    columns: ['Category', 'Emirate', 'Members', 'HSB', 'LSB', 'Base', 'Loadings', 'Load', 'Premium'],
    rows: [['A', 'Dubai', '1', '1', '0', 'AED 6,483.09', 'AED 0.00', '0', 'AED 6,483.09']],
  },
  rateTable: { columns: ['Age band', 'Role & class', 'Count', 'Premium'], rows: [['36–45', 'Employee · Male', '1', 'AED 6,483.09']] },
  commission: { columns: ['Category', 'HSB', 'LSB'], rows: [['A', '28%', '14%']] },
  submission: [
    ['Quote ID', 'OR-SME-DS2-1226-182-000028'], ['Sequence', '28'], ['Status', 'submitted'], ['Step', '5 / 5'],
    ['Created', '17 Dec 2026, 07:14 UTC'], ['Updated', '17 Dec 2026, 07:15 UTC'], ['Generated', '17 Dec 2026, 07:15 UTC'],
    ['Declaration accepted', 'Yes'], ['Lines', 'Medical'], ['Emirate', 'Dubai'], ['Previously insured', 'No'],
    ['Previous insurer', 'Not provided'], ['Previous policy end', 'Not provided'], ['Sales agent', 'Not provided'],
    ['Notes', 'Not provided'], ['Attachments', 'None'],
  ],
  identifiers: [
    ['Record type', 'BrokerGroupQuote'], ['Schema version', '1'], ['Product group', 'pg-nas'],
    ['Product ID', 'af14e1d6-9ac0-f111-aaaf-002248e35abc'], ['Plan ID', 'b672e5d0-4cc4-4b9d-8aee-82737b92ec25'],
    ['Dataverse ID', '1dbdebfd-93ed-446c-a362-f757b599e795'], ['Inquiry type code', '1'],
    ['TPA network code', '2'], ['Dataverse network adjustment', 'AED 120.00'],
  ],
}
