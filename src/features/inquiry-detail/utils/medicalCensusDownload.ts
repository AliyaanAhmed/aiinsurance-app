import { array, at, object, type JsonObject } from './medicalWorkspace'

// Column order matches the broker portal's census upload template.
const columns = [
  ['Employee No', 'employeeNo'], ['Employee Name', 'name'], ['Relation', 'relation'],
  ['Date of Birth (DD-MM-YYYY)', 'dob'], ['Gender', 'gender'], ['Marital Status', 'marital'],
  ['Nationality', 'nationality'], ['Visa Issuance Emirate', 'visaEmirate'],
  ['Category', 'category'], ['Member Type (HSB/LSB)', 'memberType'],
] as const

function cell(value: unknown) {
  let content = value == null ? '' : String(value)
  // Quoting alone does not stop spreadsheet applications evaluating formulas.
  if (/^[\s]*[=+@-]|^[\t\r\n]/.test(content)) content = `'${content}`
  return `"${content.replace(/"/g, '""')}"`
}

export function buildMedicalCensusDownload(customer: unknown, fallbackName = 'census.csv') {
  const quote = object(object(customer).quote)
  const census = array(quote.census)
  const members = census.length ? census : array(object(customer).members)
  if (!members.length) throw new Error('No saved census members are available to download.')
  const savedName = at(quote, 'censusFile.name')
  const basename = String(savedName || fallbackName).split(/[\\/]/).at(-1) || 'census.csv'
  const filename = `${basename.replace(/\.[^.]*$/, '').replace(/[<>:"|?*]/g, '_').replace(/\p{Cc}/gu, '_') || 'census'}.csv`
  const rows = members.map((member) => {
    const confirmed = object(member.confirmedDetails)
    const normalized: JsonObject = {
      ...member,
      name: census.length ? member.name : member.fullName ?? member.name ?? confirmed.fullName,
      relation: census.length ? member.relation : member.relationship ?? member.relation,
      dob: census.length ? member.dob : member.dateOfBirth ?? member.dob ?? confirmed.dateOfBirth,
      gender: member.gender ?? confirmed.gender,
    }
    return columns.map(([, field]) => {
      const value = normalized[field]
      return cell(field === 'dob' && typeof value === 'string' ? value.replace(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/, '$3-$2-$1') : value)
    }).join(',')
  })
  return { filename, content: `\uFEFF${[columns.map(([label]) => cell(label)).join(','), ...rows].join('\r\n')}\r\n` }
}
