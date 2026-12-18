/** Rating rules from the existing broker portal planCatalog; no customer/demo records. */
export const emirates = ['Dubai', 'Abu Dhabi', 'Northern Emirates']
export const industries = [
  'Other Industries',
  'Educational Institutes',
  'Medical Providers',
  'Construction',
  'Consultancy',
  'Hotels & Hospitality',
  'Logistics & Shipping',
  'Oil & Gas',
  'Restaurants',
  'Retail',
  'Technology',
  'Trading',
]
export const tpaOptions = [
  'Sukoon Insurance',
  'Daman (National Health Insurance)',
  'Orient Takaful',
  'AXA Gulf (GIG)',
  'Al Wathba National Insurance',
  'Abu Dhabi National Insurance (ADNIC)',
  'Dubai Insurance',
  'Al Sagr National Insurance',
  'Watania Takaful',
  'Union Insurance',
  'Other',
]
export const planTiers = [
  { id: 'nextcare', name: 'Nextcare' },
  { id: 'nas', name: 'NAS' },
  { id: 'globemed', name: 'GlobeMed' },
]
export const categoryDefaults = [
  { id: 'pg-nextcare', name: 'Nextcare SME Direct Sales 2', tpa: 'nextcare' },
  { id: 'pg-nas', name: 'NAS Advantage Direct Sales 2', tpa: 'nas' },
  { id: 'pg-globemed', name: 'GlobeMed Direct Sales 2', tpa: 'globemed' },
]
export const plans = [
  {
    id: 'nc-gnplus',
    tpa: 'nextcare',
    name: 'Plan1 GN+',
    tier: 'Comprehensive',
    network: 'Nextcare GN+',
    emirates: ['Dubai', 'Abu Dhabi', 'Northern Emirates'],
    aal: 2e6,
    scope: 'Worldwide',
    room: 'Private',
    opDeductible: '20% max AED 50',
    factor: 1.45,
  },
  {
    id: 'nc-rn2',
    tpa: 'nextcare',
    name: 'Plan3 RN2',
    tier: 'Basic',
    network: 'Nextcare RN2 (clinics only for OP)',
    emirates: ['Dubai', 'Northern Emirates'],
    aal: 5e5,
    scope: 'UAE only',
    room: 'Semi-private',
    opDeductible: '20% max AED 100',
    factor: 0.82,
  },
  {
    id: 'nas-gold',
    tpa: 'nas',
    name: 'Advantage Gold',
    tier: 'Comprehensive',
    network: 'NAS Gold',
    emirates: ['Dubai', 'Abu Dhabi'],
    aal: 1e6,
    scope: 'Worldwide excl. USA & Canada',
    room: 'Private',
    opDeductible: '20% max AED 50',
    factor: 1.2,
  },
  {
    id: 'nas-silver',
    tpa: 'nas',
    name: 'Advantage Silver',
    tier: 'Enhanced',
    network: 'NAS Silver',
    emirates: ['Dubai', 'Northern Emirates'],
    aal: 75e4,
    scope: 'MENA',
    room: 'Semi-private',
    opDeductible: '20% max AED 75',
    factor: 0.98,
  },
  {
    id: 'gm-premier',
    tpa: 'globemed',
    name: 'Premier',
    tier: 'Comprehensive',
    network: 'GlobeMed Premier',
    emirates: ['Dubai', 'Abu Dhabi', 'Northern Emirates'],
    aal: 15e5,
    scope: 'Worldwide excl. USA',
    room: 'Private',
    opDeductible: '20% max AED 50',
    factor: 1.3,
  },
  {
    id: 'gm-essential',
    tpa: 'globemed',
    name: 'Essential',
    tier: 'Basic',
    network: 'GlobeMed Essential',
    emirates: ['Dubai', 'Northern Emirates'],
    aal: 15e4,
    scope: 'UAE only',
    room: 'Ward',
    opDeductible: '20% max AED 100',
    factor: 0.55,
  },
]
export const getPlan = (e?: string) => plans.find((t) => t.id === e)
export const formatTpa = (e?: string) => {
  let t
  return ((t = planTiers.find((r) => r.id === e)) == null ? undefined : t.name) ?? '—'
}
export const benefitOptions = [
  {
    id: 'deductible',
    name: 'Deductible per consultation',
    options: [
      { v: 'Nil', load: 0.08 },
      { v: '20% max AED 50', load: 0 },
      { v: '20% max AED 75', load: -0.03 },
      { v: '20% max AED 100', load: -0.05 },
    ],
    def: '20% max AED 50',
  },
  {
    id: 'drugsLimit',
    name: 'Prescribed drugs annual limit',
    options: [
      { v: 'Up to AAL', load: 0.04 },
      { v: 'AED 10,000', load: 0 },
    ],
    def: 'AED 10,000',
  },
  {
    id: 'drugsCopay',
    name: 'Prescribed drugs co-pay',
    options: [
      { v: 'Nil', load: 0.05 },
      { v: '10%', load: 0 },
      { v: '20%', load: -0.03 },
    ],
    def: '10%',
  },
  {
    id: 'diagCopay',
    name: 'Diagnostics co-pay',
    options: [
      { v: 'Nil', load: 0.03 },
      { v: '10%', load: 0 },
      { v: '20%', load: -0.02 },
    ],
    def: '10%',
  },
  {
    id: 'maternity',
    name: 'In-patient maternity',
    options: [
      { v: 'AED 20,000', load: 0 },
      { v: 'AED 25,000', load: 0.02 },
    ],
    def: 'AED 20,000',
  },
  {
    id: 'matCopay',
    name: 'Maternity in-patient co-pay',
    options: [
      { v: '0%', load: 0.01 },
      { v: '10%', load: 0 },
    ],
    def: '10%',
  },
  {
    id: 'dental',
    name: 'Dental',
    options: [
      { v: 'Not covered', load: 0 },
      { v: 'AED 500, 30% co-pay', load: 0.02 },
      { v: 'AED 2,000, 20% co-pay', load: 0.04 },
      { v: 'AED 5,000, 10% co-pay', load: 0.07 },
    ],
    def: 'Not covered',
  },
  {
    id: 'optical',
    name: 'Optical',
    options: [
      { v: 'Not covered', load: 0 },
      { v: 'AED 1,500, 20% co-pay', load: 0.015 },
      { v: 'AED 2,500, 10% co-pay', load: 0.025 },
    ],
    def: 'Not covered',
  },
]
export const planRateFactors = [
  { id: 'altMed', name: 'Alternative medicine (AED 3,000)', load: 0.01 },
  { id: 'wellness', name: 'Annual health check-up', load: 0.01 },
]
export const createBenefits = () => Object.fromEntries(benefitOptions.map((e) => [e.id, e.def]))
export const extraBenefits = [
  { band: '0-17', from: 0, to: 17, rate: 3200 },
  { band: '18-35', from: 18, to: 35, rate: 4800 },
  { band: '36-45', from: 36, to: 45, rate: 6200 },
  { band: '46-55', from: 46, to: 55, rate: 8900 },
  { band: '56-60', from: 56, to: 60, rate: 12400 },
  { band: '61-65', from: 61, to: 65, rate: 16800 },
  { band: '66-69', from: 66, to: 69, rate: 21e3 },
  { band: '70-75', from: 70, to: 75, rate: 26500 },
  { band: '76-80', from: 76, to: 80, rate: 32e3 },
  { band: '81-85', from: 81, to: 85, rate: 38e3 },
  { band: '86-90', from: 86, to: 90, rate: 45e3 },
]
export const rates = { Male: 1, 'Single Female': 1.1, 'Married Female': 1.45 }
export const baseRate = { Dubai: 1, 'Abu Dhabi': 1.08, 'Northern Emirates': 0.92 }
export const industryFactors = {
  'Medical Providers': 1.05,
  'Educational Institutes': 0.97,
  Construction: 1.06,
  'Oil & Gas': 1.04,
}
export const getVolumeDiscount = (e: number) => (e < 20 ? 1.1 : e < 50 ? 1 : 0.95)
export const pricingFactors = 37
export const defaultFees = 0.05
export const commissionOptions = 60
export const minimumMembers = 20

