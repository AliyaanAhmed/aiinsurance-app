import {
  AtSign, Award, Baby, BadgeDollarSign, BadgeInfo, BedDouble, BriefcaseBusiness,
  Building, Building2, CalendarClock, CalendarDays, CalendarOff, CalendarPlus, CheckCircle2, CirclePlus, ClipboardCheck, Coins, Database, Eye,
  FileBadge, FileCheck2, FileCode, FileText, GitCommitHorizontal, Globe2, Hash, HeartHandshake, HeartPulse, History, Landmark, Layers3,
  ListOrdered, Mail, Mailbox, MapPin, Navigation, Network, Paperclip, Percent, Pill, Receipt,
  Share2, ShieldCheck, Sigma, SlidersHorizontal, Smartphone, Smile,
  Sparkles, Stethoscope, StickyNote, Tag, Phone, UserCheck, UserPlus, UserRound, UsersRound, Wallet,
  type LucideIcon,
} from 'lucide-react'

const icons: Readonly<Record<string, LucideIcon>> = {
  'Company Name': Building2, Industry: BriefcaseBusiness, 'Trade Licence': FileBadge,
  'Licence Expiry': CalendarDays, 'Registration Emirate': MapPin, Website: Globe2,
  Address: Navigation, 'PO Box': Mailbox, 'Applicant Email': Mail, Mobile: Smartphone,
  'Company Contact': UserRound, 'Job Title': BadgeInfo, 'Contact Email': AtSign,
  'Contact Phone': Phone, 'Total Employees': UsersRound, 'Eligible Employees': UserCheck,
  'Estimated Members': UserPlus, 'Priced Members': BadgeDollarSign,
  'Selected Plan': Award, TPA: Building, Network, 'Annual Limit': Wallet,
  'Geographic Scope': Globe2, Room: BedDouble, 'Gross Premium': Coins,
  'Basmah / ICP Fee': Landmark, 'VAT (5%)': Percent, 'Total Before Rounding': Sigma,
  'Plan Code': FileCode, Tier: Award, Emirates: MapPin, Scope: Globe2,
  'Plan Outpatient Deductible': Receipt, 'Plan Factor': SlidersHorizontal,
  'Category Deductible': Receipt, 'Drug Limit': Pill, 'Drug Copay': Percent,
  'Diagnostics Copay': Stethoscope, 'Maternity Limit': Baby, 'Maternity Copay': Percent,
  Dental: Smile, Optical: Eye, 'Optional Benefits': CirclePlus,
  'Group Size': UsersRound, 'MAF For All': FileCheck2, 'MAF Count': ClipboardCheck,
  'Census Entries': ListOrdered,
  Commission: Percent, 'Dependant Share': HeartHandshake, 'Provider': Building2,
  Coverage: ShieldCheck, 'Plan Network': Share2,
  'Quote ID': Hash, Status: CheckCircle2, Step: GitCommitHorizontal, Sequence: Layers3,
  Lines: HeartPulse, Emirate: MapPin, Created: CalendarPlus, Updated: CalendarClock,
  Generated: Sparkles, 'Previously Insured': History, Attachments: Paperclip,
  'Previous Insurer': Building, 'Previous Policy End': CalendarOff, 'Sales Agent': UserCheck,
  Notes: StickyNote, 'Record Type': Database, 'Product Group': Tag,
  'Inquiry Type Code': ListOrdered, 'TPA Network Code': Network,
  'Dataverse Network Adjustment': SlidersHorizontal,
}

export function medicalPanelIcon(label: string): LucideIcon {
  return icons[label] ?? FileText
}
