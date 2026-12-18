import { baseRate, benefitOptions, extraBenefits, getPlan, getVolumeDiscount, industryFactors, planRateFactors, rates } from '../data/medicalRatingCatalog'
import { array, at, number, object, put, type MedicalDocument, type JsonObject } from './medicalWorkspace'

function date(value: unknown) {
  if (typeof value !== 'string' || !value) return null
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value)
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(value)
  if (!match && !iso) return null
  if (iso) {
    const calendar = new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3]))
    if (calendar.getUTCMonth() !== +iso[2] - 1 || calendar.getUTCDate() !== +iso[3]) return null
  }
  const d = match ? new Date(Date.UTC(+match[3], +match[2] - 1, +match[1])) : new Date(value)
  if (!Number.isFinite(d.getTime())) return null
  if (match && (d.getUTCDate() !== +match[1] || d.getUTCMonth() !== +match[2] - 1)) return null
  return d
}
export function validateMedicalValue(key: string, value: unknown) {
  if (/^(record\.(aur_base_premium|aur_inquiry_type|statuscode)|customer\.premium\.(vatPercent|networkAdjustmentPercent|networkAdjustmentAmount)|customer\.quote\.(commissionPct|dependantContribution\.value))$/.test(key) && typeof value !== 'number') throw new Error('Enter a valid numeric value or select an available option.')
  if (key === 'record.aur_name' && (typeof value !== 'string' || !value.trim())) throw new Error('Inquiry name is required.')
  if (typeof value === 'number' && (!Number.isFinite(value) || value < 0)) throw new Error('Amounts and counts must be valid non-negative numbers.')
  if (typeof value === 'number' && /(?:Pct|Percent|\.vatPercent|Contribution.value)$/.test(key) && value > 100) throw new Error('Percentages must be between 0 and 100.')
  if (/\.(totalEmployees|eligibleEmployees)$/.test(key) && value !== '' && !Number.isInteger(Number(value))) throw new Error('Employee counts must be whole numbers.')
  if (/\.(dob|dateOfBirth|startDate|endDate|licenceExpiry|previousPolicyEnd)$/.test(key) && value && !date(value)) throw new Error('Enter a valid date (YYYY-MM-DD, or DD-MM-YYYY for census dates).')
  if (/\.(email|emailaddress1)$/.test(key) && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) throw new Error('Enter a valid email address.')
}

/** Same factors, age bands, loadings, VAT base and rounding as the broker portal.
 * Recalculation runs only after a rating input changes; merely opening/saving notes
 * must never re-rate a historical quote using today's catalogue.
 */
export function recalculateMedical(doc: MedicalDocument, changed: readonly string[]) {
  if (doc.customer.recordType !== 'BrokerGroupQuote') return
  const c = doc.customer, q = object(c.quote)
  const rerate = changed.some((key) => /customer\.(quote\.(census|categories|industry|startDate)|members)/.test(key))
  const financial = rerate || changed.some((key) => /(?:premium\.|aur_base_premium|commissionPct)/.test(key))
  if (!financial) return
  const premium = object(c.premium), breakdown = object(c.pricingBreakdown)
  let pricing = object(q.pricing)
  const commissionPct = number(q.commissionPct) ?? 10
  if (rerate) {
    const members = array(q.census).length ? array(q.census) : array(c.members)
    const start = date(q.startDate)
    if (!start) throw new Error('A valid policy start date is required to recalculate member pricing.')
    const valid = members.filter((m) => date(m.dob ?? m.dateOfBirth))
    if (valid.length !== members.length) throw new Error('Correct each member date of birth before recalculating pricing.')
    const categories = array(q.categories)
    if (members.some((m) => !categories.some((cat) => cat.letter === m.category))) throw new Error('Every member must belong to an existing plan category.')
    const volume = getVolumeDiscount(valid.length), industry = industryFactors[String(q.industry) as keyof typeof industryFactors] ?? 1
    const memberRows: JsonObject[] = [], rateTable: Record<string, Record<string, { count: number; premium: number }>> = {}
    const priced = categories.map((category) => {
      const previous = array(pricing.categories).find((cat) => cat.letter === category.letter)
      const snapshot = object(previous?.plan)
      const plan = snapshot.id === category.planId ? snapshot : getPlan(String(category.planId))
      if (!plan || number(plan.factor) === undefined) throw new Error(`Category ${category.letter}: no saved rating plan or recognized catalogue plan is available.`)
      const emirate = baseRate[String(category.emirate) as keyof typeof baseRate]
      if (emirate === undefined) throw new Error(`Category ${category.letter}: select a supported rating emirate.`)
      const benefits = object(category.benefits), optional = object(category.optional)
      let load = 0
      benefitOptions.forEach((benefit) => {
        const chosen = benefits[benefit.id]
        const option = benefit.options.find((o) => o.v === chosen)
        if (chosen !== undefined && !option) throw new Error(`Category ${category.letter}: unsupported ${benefit.name}.`)
        load += option?.load ?? 0
      })
      planRateFactors.forEach((option) => { if (optional[option.id]) load += option.load })
      const catMembers = valid.filter((m) => m.category === category.letter)
      let base = 0
      catMembers.forEach((m) => {
        const dob = date(m.dob ?? m.dateOfBirth)!
        let age = start.getUTCFullYear() - dob.getUTCFullYear()
        if (start.getUTCMonth() < dob.getUTCMonth() || (start.getUTCMonth() === dob.getUTCMonth() && start.getUTCDate() < dob.getUTCDate())) age--
        if (age < 0 || age > 90) throw new Error(`Member ${m.name ?? m.fullName}: age must be between 0 and 90 at policy start.`)
        if (m.gender !== 'Male' && m.gender !== 'Female') throw new Error(`Member ${m.name ?? m.fullName}: select Male or Female for rating.`)
        const band = extraBenefits.find((b) => age >= b.from && age <= b.to)!
        const cls = m.gender === 'Male' ? 'Male' : m.marital === 'Married' ? 'Married Female' : 'Single Female'
        const role = (m.relation ?? m.relationship) === 'Employee' ? 'Employee' : 'Dependant'
        const rate = band.rate * rates[cls] * Number(plan.factor) * emirate * industry * volume
        const amount = rate * (1 + load)
        base += rate
        const group = rateTable[band.band] ??= {}
        const entry = group[`${role} · ${cls}`] ??= { count: 0, premium: 0 }
        entry.count++; entry.premium += amount
        memberRows.push({ ...m, name: m.name ?? m.fullName, age, band: band.band, cls, role, rate, premium: amount, maf: valid.length < 20 || age > 60 })
      })
      return { ...previous, letter: category.letter, plan, emirate: category.emirate, members: catMembers.length, base, loadings: base * load, load, premium: base * (1 + load), hsb: catMembers.filter((m) => m.memberType === 'HSB').length, lsb: catMembers.filter((m) => m.memberType === 'LSB').length }
    })
    pricing = { ...pricing, members: valid.length, categories: priced, memberRows, rateTable, premium: priced.reduce((sum, cat) => sum + cat.premium, 0), icpFee: 37 * valid.length, factors: { groupSize: volume, industry, mafAll: valid.length < 20 }, mafCount: memberRows.filter((m) => m.maf).length }
    // Reprice every saved option against its own plan factor, not another category's total.
    const snapshots = object(q.planSnapshot)
    for (const kind of ['generated', 'finalized']) {
      if (!Array.isArray(snapshots[kind])) continue
      snapshots[kind] = array(snapshots[kind]).map((option) => {
        const cat = priced.find((cat) => cat.letter === option.category)
        const plan = getPlan(String(option.id))
        if (!cat) return option
        if (String(option.line).toLowerCase() !== 'medical') {
          const [benefitId, ...parts] = String(option.id).split(':')
          const benefit = benefitOptions.find((b) => b.id === benefitId)
          const selected = benefit?.options.find((o) => o.v === parts.join(':'))
          return selected ? { ...option, annual: Number(cat.members) > 0 ? cat.base * selected.load * 1.05 : null } : option
        }
        if (!plan) return { ...option, annual: null }
        return { ...option, annual: Number(cat.members) > 0 ? kind === 'finalized' && option.id === cat.plan.id ? cat.premium : cat.base / Number(cat.plan.factor) * plan.factor : null }
      })
    }
    q.planSnapshot = snapshots
    const providers = [...new Set(priced.map((cat) => String(cat.plan.tpa)).filter((value) => value && value !== 'undefined'))]
    const names: Record<string, string> = { nas: 'NAS', nextcare: 'NextCare', globemed: 'GlobeMed' }
    doc.record.aur_tpa = providers.length === 1 ? names[providers[0]] ?? providers[0] : providers.length ? 'Multiple' : doc.record.aur_tpa
    c.tpa = doc.record.aur_tpa
    for (const key of changed.filter((path) => /^customer\.quote\.categories\.\d+\.planId$/.test(path))) {
      const index = Number(key.split('.')[3]), category = priced[index]
      for (const path of ['selectedPlans', 'quote.dataverseDetails.plans']) {
        const selected = array(at(c, path)).map((item) => item.category === category.letter ? { ...item, name: category.plan.name, id: undefined } : item)
        put(c, path, selected)
      }
    }
  }
  pricing.commission = array(pricing.categories).map((cat) => ({ letter: cat.letter, hsb: commissionPct / 100, lsb: commissionPct / 200 }))
  const gross = number(pricing.premium) ?? number(premium.grossPremium)
  const fee = number(pricing.icpFee) ?? number(breakdown.basmahFee)
  const vatPct = number(premium.vatPercent) ?? number(breakdown.vatPercent)
  if (gross === undefined || fee === undefined || vatPct === undefined) throw new Error('Saved gross premium, ICP fee and VAT rate are required to update totals.')
  const vat = (gross + fee) * vatPct / 100, total = gross + fee + vat
  Object.assign(pricing, { premium: gross, icpFee: fee, vat, total, monthly: total / 12 })
  c.premium = { ...premium, basePremium: doc.record.aur_base_premium, referenceSubtotal: gross, grossPremium: gross, vatPercent: vatPct, vatAmount: vat, exactTotalAmount: total, totalAmountCharge: Math.round(total) }
  c.pricingBreakdown = { ...breakdown, annualPremium: gross, networkAdjustmentPercent: premium.networkAdjustmentPercent, networkAdjustmentAmount: premium.networkAdjustmentAmount, networkAdjustedGrossPremium: gross, basmahFee: fee, vatPercent: vatPct, vat, totalAnnual: total, monthlyEquivalent: total / 12 }
  q.pricing = pricing
  c.quote = q
  if (at(c, 'plan.vat') !== undefined) put(c, 'plan.vat', vatPct)
  if (at(q, 'dataverseDetails.networkAdjustmentPremium') !== undefined) put(q, 'dataverseDetails.networkAdjustmentPremium', premium.networkAdjustmentAmount)
  Object.assign(doc.record, { aur_gross_premium: Math.round(gross), aur_total_amount_charge: Math.round(total) })
}

export function synchronizeMedicalMirrors(doc: MedicalDocument, changed: readonly string[]) {
  const q = object(doc.customer.quote)
  if (changed.some((key) => key.startsWith('customer.quote.census.'))) {
    const existing = array(doc.customer.members)
    doc.customer.members = array(q.census).map((m) => ({ ...existing.find((item) => item.id !== undefined && item.id === m.id), ...m, fullName: m.name, dateOfBirth: m.dob, relationship: m.relation }))
  }
  if (changed.some((key) => key.startsWith('customer.members.')) && doc.customer.recordType === 'BrokerGroupQuote') {
    q.census = array(doc.customer.members).map((m) => ({ ...m, name: m.fullName ?? m.name, dob: m.dateOfBirth ?? m.dob, relation: m.relationship ?? m.relation }))
    doc.customer.members = array(q.census).map((m) => ({ ...m, fullName: m.name, dateOfBirth: m.dob, relationship: m.relation }))
    doc.customer.quote = q
  }
  if (changed.includes('customer.quote.company') && String(doc.record.aur_name).startsWith('Group medical quote - ') && !changed.includes('record.aur_name')) doc.record.aur_name = `Group medical quote - ${q.company}`
  if (changed.includes('record.aur_inquiry_type')) doc.customer.inquiryType = doc.record.aur_inquiry_type
  const start = date(q.startDate), end = date(q.endDate)
  if (changed.some((key) => /\.(startDate|endDate)$/.test(key)) && start && end && end < start) throw new Error('Policy end must be on or after policy start.')
}
