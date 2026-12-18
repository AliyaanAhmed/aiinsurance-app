// Generated from health-insurance brokerAiSnapshot.ts. Rebuild with scripts/sync-medical-ai.mjs.

// ../health-insurance/src/features/broker-portal/state/brokerPersistence.ts
function restoreDates(value) {
  if (Array.isArray(value)) return value.map(restoreDates);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, restoreDates(entry)])
    );
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return value;
}
var remoteWriteQueue = Promise.resolve();

// ../health-insurance/src/features/broker-portal/lib/formatters.ts
var arabic = {
  Dashboard: "\u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645",
  Quotes: "\u0639\u0631\u0648\u0636 \u0627\u0644\u0623\u0633\u0639\u0627\u0631",
  Clients: "\u0627\u0644\u0639\u0645\u0644\u0627\u0621",
  "Plans library": "\u0645\u0643\u062A\u0628\u0629 \u0627\u0644\u062E\u0637\u0637",
  Documents: "\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A",
  Settings: "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",
  "Style guide": "\u062F\u0644\u064A\u0644 \u0627\u0644\u062A\u0635\u0645\u064A\u0645",
  "Sitemap & flow": "\u062E\u0631\u064A\u0637\u0629 \u0627\u0644\u0634\u0627\u0634\u0627\u062A",
  Prototype: "\u0627\u0644\u0646\u0645\u0648\u0630\u062C \u0627\u0644\u0623\u0648\u0644\u064A",
  Collapse: "\u0637\u064A",
  "Search quotes, clients, QRN\u2026": "\u0627\u0628\u062D\u062B \u0639\u0646 \u0639\u0631\u0636 \u0623\u0648 \u0639\u0645\u064A\u0644\u2026",
  "Ask AI": "\u0627\u0633\u0623\u0644 \u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A",
  "Create quote": "\u0625\u0646\u0634\u0627\u0621 \u0639\u0631\u0636",
  "How it works": "\u0643\u064A\u0641 \u064A\u0639\u0645\u0644",
  "State preview": "\u062D\u0627\u0644\u0629 \u0627\u0644\u0639\u0631\u0636",
  "View as role": "\u0627\u0644\u0639\u0631\u0636 \u062D\u0633\u0628 \u0627\u0644\u062F\u0648\u0631",
  Back: "\u0631\u062C\u0648\u0639",
  Continue: "\u0645\u062A\u0627\u0628\u0639\u0629",
  "Save as draft": "\u062D\u0641\u0638 \u0643\u0645\u0633\u0648\u062F\u0629",
  "Submit quote": "\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0639\u0631\u0636",
  "Company info": "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0634\u0631\u0643\u0629",
  Census: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0623\u0639\u0636\u0627\u0621",
  "Plan selection": "\u0627\u062E\u062A\u064A\u0627\u0631 \u0627\u0644\u062E\u0637\u0629",
  "Benefits & pricing": "\u0627\u0644\u0645\u0632\u0627\u064A\u0627 \u0648\u0627\u0644\u062A\u0633\u0639\u064A\u0631",
  "Review & submit": "\u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0625\u0631\u0633\u0627\u0644",
  "Your quote so far": "\u0639\u0631\u0636\u0643 \u062D\u062A\u0649 \u0627\u0644\u0622\u0646",
  "Sign in": "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644",
  Email: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A",
  Password: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
  "Select members": "\u0627\u062E\u062A\u064A\u0627\u0631 \u0627\u0644\u0623\u0639\u0636\u0627\u0621",
  "Form & delivery": "\u0627\u0644\u0646\u0645\u0648\u0630\u062C \u0648\u0627\u0644\u0625\u0631\u0633\u0627\u0644",
  "Review & send": "\u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0625\u0631\u0633\u0627\u0644",
  "Your MAF so far": "\u0646\u0645\u0648\u0630\u062C\u0643 \u062D\u062A\u0649 \u0627\u0644\u0622\u0646",
  "Log out": "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062E\u0631\u0648\u062C",
  Profile: "\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A",
  Agency: "\u0627\u0644\u0648\u0643\u0627\u0644\u0629",
  Notifications: "\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A"
};
var arabicByLabel = new Map(Object.entries(arabic).map(([label, value]) => [label.toLowerCase(), value]));
var formatAed = (e, t = {}) => e == null || Number.isNaN(e) ? "\u2014" : `AED ${Number(e).toLocaleString("en-US", { minimumFractionDigits: t.dp ?? 2, maximumFractionDigits: t.dp ?? 2 })}`;
var formatNumber = (e, t = 0) => Number(e).toLocaleString("en-US", { minimumFractionDigits: t, maximumFractionDigits: t });
var padTwo = (e) => String(e).padStart(2, "0");
var formatDate = (e) => e ? `${padTwo(e.getDate())}/${padTwo(e.getMonth() + 1)}/${e.getFullYear()}` : "\u2014";
var today = () => {
  const e = /* @__PURE__ */ new Date();
  return new Date(e.getFullYear(), e.getMonth(), e.getDate());
};
var daysBetween = (e, t) => Math.round((Number(t) - Number(e)) / 864e5);
function parseDateOfBirth(e) {
  const t = /^(\d{2})-(\d{2})-(\d{4})$/.exec(e || "");
  if (!t) return null;
  const r = new Date(+t[3], +t[2] - 1, +t[1]);
  return r.getMonth() === +t[2] - 1 ? r : null;
}
function ageOn(e, t) {
  if (!e || !t) return 0;
  let r = t.getFullYear() - e.getFullYear();
  if (t.getMonth() < e.getMonth() || t.getMonth() === e.getMonth() && t.getDate() < e.getDate()) {
    r -= 1;
  }
  return r;
}

// ../health-insurance/src/features/broker-portal/data/planCatalog.ts
var planTiers = [
  { id: "nextcare", name: "Nextcare" },
  { id: "nas", name: "NAS" },
  { id: "globemed", name: "GlobeMed" }
];
var plans = [
  {
    id: "nc-gnplus",
    tpa: "nextcare",
    name: "Plan1 GN+",
    tier: "Comprehensive",
    network: "Nextcare GN+",
    emirates: ["Dubai", "Abu Dhabi", "Northern Emirates"],
    aal: 2e6,
    scope: "Worldwide",
    room: "Private",
    opDeductible: "20% max AED 50",
    factor: 1.45
  },
  {
    id: "nc-rn2",
    tpa: "nextcare",
    name: "Plan3 RN2",
    tier: "Basic",
    network: "Nextcare RN2 (clinics only for OP)",
    emirates: ["Dubai", "Northern Emirates"],
    aal: 5e5,
    scope: "UAE only",
    room: "Semi-private",
    opDeductible: "20% max AED 100",
    factor: 0.82
  },
  {
    id: "nas-gold",
    tpa: "nas",
    name: "Advantage Gold",
    tier: "Comprehensive",
    network: "NAS Gold",
    emirates: ["Dubai", "Abu Dhabi"],
    aal: 1e6,
    scope: "Worldwide excl. USA & Canada",
    room: "Private",
    opDeductible: "20% max AED 50",
    factor: 1.2
  },
  {
    id: "nas-silver",
    tpa: "nas",
    name: "Advantage Silver",
    tier: "Enhanced",
    network: "NAS Silver",
    emirates: ["Dubai", "Northern Emirates"],
    aal: 75e4,
    scope: "MENA",
    room: "Semi-private",
    opDeductible: "20% max AED 75",
    factor: 0.98
  },
  {
    id: "gm-premier",
    tpa: "globemed",
    name: "Premier",
    tier: "Comprehensive",
    network: "GlobeMed Premier",
    emirates: ["Dubai", "Abu Dhabi", "Northern Emirates"],
    aal: 15e5,
    scope: "Worldwide excl. USA",
    room: "Private",
    opDeductible: "20% max AED 50",
    factor: 1.3
  },
  {
    id: "gm-essential",
    tpa: "globemed",
    name: "Essential",
    tier: "Basic",
    network: "GlobeMed Essential",
    emirates: ["Dubai", "Northern Emirates"],
    aal: 15e4,
    scope: "UAE only",
    room: "Ward",
    opDeductible: "20% max AED 100",
    factor: 0.55
  }
];
var getPlan = (e) => plans.find((t) => t.id === e);
var formatTpa = (e) => {
  var t;
  return ((t = planTiers.find((r) => r.id === e)) == null ? void 0 : t.name) ?? "\u2014";
};
var benefitOptions = [
  {
    id: "deductible",
    name: "Deductible per consultation",
    options: [
      { v: "Nil", load: 0.08 },
      { v: "20% max AED 50", load: 0 },
      { v: "20% max AED 75", load: -0.03 },
      { v: "20% max AED 100", load: -0.05 }
    ],
    def: "20% max AED 50"
  },
  {
    id: "drugsLimit",
    name: "Prescribed drugs annual limit",
    options: [
      { v: "Up to AAL", load: 0.04 },
      { v: "AED 10,000", load: 0 }
    ],
    def: "AED 10,000"
  },
  {
    id: "drugsCopay",
    name: "Prescribed drugs co-pay",
    options: [
      { v: "Nil", load: 0.05 },
      { v: "10%", load: 0 },
      { v: "20%", load: -0.03 }
    ],
    def: "10%"
  },
  {
    id: "diagCopay",
    name: "Diagnostics co-pay",
    options: [
      { v: "Nil", load: 0.03 },
      { v: "10%", load: 0 },
      { v: "20%", load: -0.02 }
    ],
    def: "10%"
  },
  {
    id: "maternity",
    name: "In-patient maternity",
    options: [
      { v: "AED 20,000", load: 0 },
      { v: "AED 25,000", load: 0.02 }
    ],
    def: "AED 20,000"
  },
  {
    id: "matCopay",
    name: "Maternity in-patient co-pay",
    options: [
      { v: "0%", load: 0.01 },
      { v: "10%", load: 0 }
    ],
    def: "10%"
  },
  {
    id: "dental",
    name: "Dental",
    options: [
      { v: "Not covered", load: 0 },
      { v: "AED 500, 30% co-pay", load: 0.02 },
      { v: "AED 2,000, 20% co-pay", load: 0.04 },
      { v: "AED 5,000, 10% co-pay", load: 0.07 }
    ],
    def: "Not covered"
  },
  {
    id: "optical",
    name: "Optical",
    options: [
      { v: "Not covered", load: 0 },
      { v: "AED 1,500, 20% co-pay", load: 0.015 },
      { v: "AED 2,500, 10% co-pay", load: 0.025 }
    ],
    def: "Not covered"
  }
];
var planRateFactors = [
  { id: "altMed", name: "Alternative medicine (AED 3,000)", load: 0.01 },
  { id: "wellness", name: "Annual health check-up", load: 0.01 }
];
var createBenefits = () => Object.fromEntries(benefitOptions.map((e) => [e.id, e.def]));
var extraBenefits = [
  { band: "0-17", from: 0, to: 17, rate: 3200 },
  { band: "18-35", from: 18, to: 35, rate: 4800 },
  { band: "36-45", from: 36, to: 45, rate: 6200 },
  { band: "46-55", from: 46, to: 55, rate: 8900 },
  { band: "56-60", from: 56, to: 60, rate: 12400 },
  { band: "61-65", from: 61, to: 65, rate: 16800 },
  { band: "66-69", from: 66, to: 69, rate: 21e3 },
  { band: "70-75", from: 70, to: 75, rate: 26500 },
  { band: "76-80", from: 76, to: 80, rate: 32e3 },
  { band: "81-85", from: 81, to: 85, rate: 38e3 },
  { band: "86-90", from: 86, to: 90, rate: 45e3 }
];
var rates = { Male: 1, "Single Female": 1.1, "Married Female": 1.45 };
var baseRate = { Dubai: 1, "Abu Dhabi": 1.08, "Northern Emirates": 0.92 };
var industryFactors = {
  "Medical Providers": 1.05,
  "Educational Institutes": 0.97,
  Construction: 1.06,
  "Oil & Gas": 1.04
};
var getVolumeDiscount = (e) => e < 20 ? 1.1 : e < 50 ? 1 : 0.95;
var pricingFactors = 37;
var defaultFees = 0.05;
var commissionOptions = 60;
var minimumMembers = 20;
var completedMafStatuses = ["submitted", "needs_review"];
var defaultMafSections = [
  { id: "q1", text: "Has anyone on this form been diagnosed with diabetes?" },
  { id: "q2", text: "High blood pressure, heart disease or stroke?" },
  { id: "q3", text: "Cancer, tumour or abnormal growth?" },
  { id: "q4", text: "Asthma or other lung conditions?" },
  { id: "q5", text: "Kidney, liver or digestive conditions?" },
  { id: "q6", text: "Surgery or hospital admission in the last 5 years?" },
  { id: "q7", text: "Is anyone currently pregnant?" },
  { id: "q8", text: "Taking regular prescribed medication?" }
];

// ../health-insurance/src/features/broker-portal/data/demoQuotes.ts
var quoteStatuses = {
  draft: { label: "Draft", tone: "neutral" },
  in_progress: { label: "In progress", tone: "neutral" },
  submitted: { label: "Submitted", tone: "info" },
  under_review: { label: "Under review", tone: "info" },
  quoted: { label: "Quoted", tone: "accent" },
  proposal_sent: { label: "Proposal sent", tone: "accent" },
  accepted: { label: "Accepted", tone: "success" },
  maf_sent: { label: "MAF sent", tone: "info" },
  maf_in_progress: { label: "MAF in progress", tone: "info" },
  maf_completed: { label: "MAF completed", tone: "accent" },
  final_review: { label: "Underwriting review", tone: "info" },
  bound: { label: "Bound", tone: "success" },
  issued: { label: "Policy issued", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  lost: { label: "Lost", tone: "danger" },
  expired: { label: "Expired", tone: "muted" }
};
var createCategory = (e, t, r = "Dubai", a = {}) => ({
  letter: e,
  planId: t,
  emirate: r,
  benefits: { ...createBenefits(), ...a },
  optional: {}
});
var demoQuoteDefinitions = [
  [
    3,
    "Blue Ocean Maritime LLC",
    "Logistics & Shipping",
    "under_review",
    null,
    [
      createCategory("A", "nc-gnplus", "Dubai", { dental: "AED 2,000, 20% co-pay" }),
      createCategory("B", "nc-rn2")
    ],
    37,
    -1,
    { productGroup: "pg-nextcare", version: 4, tradeLicence: "DED-1127845", step: 5 }
  ],
  [
    12,
    "Al Noor Trading LLC",
    "Trading",
    "draft",
    18,
    [createCategory("A", "")],
    70,
    0,
    { productGroup: "pg-nextcare", step: 2, noCensus: true }
  ],
  [
    9,
    "Gulf Bright Technologies FZ-LLC",
    "Technology",
    "in_progress",
    42,
    [
      createCategory("A", "nas-gold", "Dubai", { optical: "AED 1,500, 20% co-pay" }),
      createCategory("B", "nas-silver")
    ],
    52,
    -2,
    { productGroup: "pg-nas", step: 4, generatedOffset: -2 }
  ],
  [
    5,
    "Desert Rose Hospitality LLC",
    "Hotels & Hospitality",
    "quoted",
    64,
    [createCategory("A", "gm-premier"), createCategory("B", "gm-essential")],
    45,
    -3,
    { productGroup: "pg-globemed", generatedOffset: -8 }
  ],
  [
    6,
    "Emirates Smart Schools LLC",
    "Educational Institutes",
    "proposal_sent",
    35,
    [createCategory("A", "nc-gnplus", "Abu Dhabi")],
    28,
    -4,
    { productGroup: "pg-nextcare", generatedOffset: -10 }
  ],
  [
    2,
    "Crescent Medical Centre LLC",
    "Medical Providers",
    "maf_in_progress",
    null,
    [createCategory("A", "nas-gold"), createCategory("B", "nas-silver")],
    22,
    -1,
    { productGroup: "pg-nas", generatedOffset: -20, crescent: true, version: 3 }
  ],
  [
    1,
    "Palm Coast Construction LLC",
    "Construction",
    "bound",
    85,
    [
      createCategory("A", "gm-premier"),
      createCategory("B", "gm-essential"),
      createCategory("C", "gm-essential", "Northern Emirates")
    ],
    -40,
    -38,
    { productGroup: "pg-globemed", generatedOffset: -70 }
  ],
  [
    11,
    "Falcon Freight Services LLC",
    "Logistics & Shipping",
    "submitted",
    16,
    [createCategory("A", "nc-rn2")],
    33,
    -1,
    { productGroup: "pg-nextcare", generatedOffset: -1 }
  ],
  [
    4,
    "Oasis Gourmet Restaurants LLC",
    "Restaurants",
    "declined",
    28,
    [createCategory("A", "gm-essential")],
    20,
    -12,
    { productGroup: "pg-globemed", generatedOffset: -25 }
  ],
  [
    7,
    "Skyline Consultancy FZE",
    "Consultancy",
    "lost",
    12,
    [createCategory("A", "nas-silver")],
    15,
    -9,
    { productGroup: "pg-nas", generatedOffset: -30 }
  ],
  [
    8,
    "Marina Retail Group LLC",
    "Retail",
    "expired",
    30,
    [createCategory("A", "nc-rn2"), createCategory("B", "nc-rn2", "Northern Emirates")],
    5,
    -35,
    { productGroup: "pg-nextcare", generatedOffset: -40 }
  ],
  [
    10,
    "Zenith Oil Field Services LLC",
    "Oil & Gas",
    "quoted",
    48,
    [createCategory("A", "nc-gnplus"), createCategory("B", "nc-rn2")],
    40,
    -2,
    { productGroup: "pg-nextcare", generatedOffset: -22 }
  ],
  [
    13,
    "Harbour View Real Estate LLC",
    "Other Industries",
    "draft",
    20,
    [createCategory("A", "nas-silver")],
    60,
    -1,
    { productGroup: "pg-nas", step: 4 }
  ],
  [
    14,
    "Al Fajr Engineering Works LLC",
    "Construction",
    "in_progress",
    26,
    [createCategory("A", "gm-premier")],
    48,
    -14,
    { productGroup: "pg-globemed", step: 4, generatedOffset: -26 }
  ],
  [
    15,
    "Al Reem Hospitality LLC",
    "Hotels & Hospitality",
    "accepted",
    30,
    [createCategory("A", "gm-premier"), createCategory("B", "gm-essential")],
    35,
    -1,
    { productGroup: "pg-globemed", generatedOffset: -12, version: 2 }
  ]
];
var relations = ["Employee", "Spouse", "Son", "Daughter"];
var genders = ["Male", "Female"];
var maritalStatuses = ["Single", "Married"];
var memberTypes = ["HSB", "LSB"];
var categoryLetters = ["A", "B", "C", "D", "E", "F"];

// ../health-insurance/src/features/broker-portal/model/census.ts
function pricingGender(e) {
  return e.gender === "Male" ? "Male" : e.marital === "Married" ? "Married Female" : "Single Female";
}
function validateCensus(e, t) {
  const r = {};
  const a = categoryLetters.slice(0, t);
  const s = new Set(e.filter((d) => d.relation === "Employee").map((d) => d.employeeNo));
  const i = (d, u, m) => {
    ;
    (r[d] || (r[d] = {}))[u] = m;
  };
  e.forEach((d) => {
    if (!d.employeeNo) {
      i(d.id, "employeeNo", "Employee No is required");
    }
    if (!d.name) {
      i(d.id, "name", "Name is required");
    }
    if (!relations.includes(d.relation)) {
      i(
        d.id,
        "relation",
        `"${d.relation || ""}" is not a valid relation (Employee, Spouse, Son, Daughter)`
      );
    }
    if (d.dob) {
      if (!parseDateOfBirth(d.dob)) {
        i(d.id, "dob", "Use DD-MM-YYYY");
      }
    } else {
      i(d.id, "dob", "Date of birth is missing");
    }
    if (!genders.includes(d.gender)) {
      i(d.id, "gender", "Gender must be Male or Female");
    }
    if (!maritalStatuses.includes(d.marital)) {
      i(d.id, "marital", "Marital status must be Single or Married");
    }
    if (!a.includes(d.category)) {
      i(d.id, "category", `Category must be ${a.join(", ")} (quote has ${t})`);
    }
    if (!memberTypes.includes(d.memberType)) {
      i(d.id, "memberType", "Member type must be HSB or LSB");
    }
    if (d.relation && d.relation !== "Employee" && d.employeeNo && !s.has(d.employeeNo)) {
      i(d.id, "employeeNo", "Dependant has no matching employee row");
    }
  });
  const c = [];
  const o = e.filter((d) => !d.nationality).length;
  if (o) {
    c.push(`${o} row${o > 1 ? "s" : ""} missing nationality (not blocking)`);
  }
  return { errors: r, warnings: c, blocking: Object.keys(r).length };
}
function summarizeCensus(e, t) {
  const a = e.filter((l) => parseDateOfBirth(l.dob)).map((l) => ageOn(parseDateOfBirth(l.dob), t));
  const s = a.length ? a.reduce((l, c) => l + c, 0) / a.length : 0;
  const i = (l) => e.reduce(
    (c, o) => ({ ...c, [o[l] || "\u2014"]: (c[o[l] || "\u2014"] || 0) + 1 }),
    {}
  );
  return {
    total: e.length,
    avgAge: s,
    over60: a.filter((l) => l > commissionOptions).length,
    gender: i("gender"),
    relation: i("relation"),
    category: i("category"),
    memberType: i("memberType")
  };
}

// ../health-insurance/src/features/broker-portal/model/pricing.ts
function benefitLoad(selectedBenefits = {}, selectedOptions = {}) {
  let load = 0;
  for (const benefit of benefitOptions) {
    const option = benefit.options.find((item) => item.v === selectedBenefits[benefit.id]);
    load += option?.load ?? 0;
  }
  for (const option of planRateFactors) {
    if (selectedOptions[option.id]) load += option.load;
  }
  return load;
}
function calculatePricing(draft, census) {
  const eligibleMembers = census.filter((member) => parseDateOfBirth(member.dob));
  const memberCount = eligibleMembers.length;
  const volumeFactor = getVolumeDiscount(memberCount);
  const industryFactor = industryFactors[draft.industry] ?? 1;
  const mafAll = memberCount < minimumMembers;
  const rateTable = {};
  const memberRows = [];
  const categories = (draft.categories || []).map((category) => {
    const plan = getPlan(category.planId);
    const members = eligibleMembers.filter((member) => member.category === category.letter);
    const load = benefitLoad(category.benefits, category.optional);
    let base = 0;
    for (const member of members) {
      const age = ageOn(parseDateOfBirth(member.dob), draft.startDate);
      const ageBand = extraBenefits.find((band) => age >= band.from && age <= band.to) ?? extraBenefits[extraBenefits.length - 1];
      const gender = pricingGender(member);
      const role = member.relation === "Employee" ? "Employee" : "Dependant";
      const rate = plan ? ageBand.rate * rates[gender] * plan.factor * (baseRate[category.emirate] ?? 1) * industryFactor * volumeFactor : 0;
      const premium2 = rate * (1 + load);
      base += rate;
      const bandTotals = rateTable[ageBand.band] ??= {};
      const groupTotals = bandTotals[`${role} \xB7 ${gender}`] ??= { count: 0, premium: 0 };
      groupTotals.count += 1;
      groupTotals.premium += premium2;
      memberRows.push({
        ...member,
        age,
        band: ageBand.band,
        cls: gender,
        role,
        rate,
        premium: premium2,
        maf: mafAll || age > commissionOptions
      });
    }
    const loadings = base * load;
    return {
      letter: category.letter,
      plan,
      emirate: category.emirate,
      members: members.length,
      base,
      loadings,
      premium: base + loadings,
      load,
      hsb: members.filter((member) => member.memberType === "HSB").length,
      lsb: members.filter((member) => member.memberType === "LSB").length
    };
  });
  const premium = categories.reduce((total2, category) => total2 + category.premium, 0);
  const icpFee = pricingFactors * memberCount;
  const vat = defaultFees * (premium + icpFee);
  const total = premium + icpFee + vat;
  const commissionRate = Number(draft.commissionPct ?? 10) / 100;
  return {
    members: memberCount,
    categories,
    premium,
    icpFee,
    vat,
    total,
    monthly: total / 12,
    factors: { groupSize: volumeFactor, industry: industryFactor, mafAll },
    mafCount: memberRows.filter((member) => member.maf).length,
    memberRows,
    rateTable,
    commission: categories.map(({ letter }) => ({
      letter,
      hsb: commissionRate,
      lsb: commissionRate / 2
    }))
  };
}

// ../health-insurance/src/features/broker-portal/features/quotes/model/aiSuggestions.ts
var roundPercent = (e, t) => t ? Math.round(e / t * 100) : 0;
function suggestCensusFixes(e, t) {
  const r = validateCensus(e, t);
  const a = [];
  e.forEach((c) => {
    const o = r.errors[c.id];
    if (o) {
      if (o.relation && /wife|husband/i.test(c.relation) ? a.push({
        id: `${c.id}-rel`,
        rowId: c.id,
        field: "relation",
        from: c.relation,
        to: "Spouse",
        label: `Row ${e.indexOf(c) + 1}: Relation \u201C${c.relation}\u201D \u2192 \u201CSpouse\u201D`,
        confidence: 0.98,
        why: "\u201CWife\u201D and \u201CHusband\u201D both map to the allowed value Spouse."
      }) : o.relation && /child|kid/i.test(c.relation) && a.push({
        id: `${c.id}-rel`,
        rowId: c.id,
        field: "relation",
        from: c.relation,
        to: c.gender === "Female" ? "Daughter" : "Son",
        label: `Row ${e.indexOf(c) + 1}: Relation \u201C${c.relation}\u201D \u2192 \u201C${c.gender === "Female" ? "Daughter" : "Son"}\u201D`,
        confidence: 0.9,
        why: "Child mapped using the gender column."
      }), o.category) {
        const d = e.find(
          (u) => u.id !== c.id && u.employeeNo === c.employeeNo && u.relation === "Employee" && categoryLetters.slice(0, t).includes(u.category)
        );
        if (d) {
          a.push({
            id: `${c.id}-cat`,
            rowId: c.id,
            field: "category",
            from: c.category,
            to: d.category,
            label: `Row ${e.indexOf(c) + 1}: Category ${c.category} \u2192 ${d.category} (same as employee ${c.employeeNo})`,
            confidence: 0.88,
            why: `Category ${c.category} doesn\u2019t exist on this quote. Dependants usually share their employee\u2019s category.`
          });
        }
      }
      if (o.dob && c.dob) {
        const d = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(c.dob) || /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(c.dob);
        if (d) {
          const u = d[1].length === 4 ? `${d[3].padStart(2, "0")}-${d[2].padStart(2, "0")}-${d[1]}` : `${d[1].padStart(2, "0")}-${d[2].padStart(2, "0")}-${d[3]}`;
          if (u === c.dob || !parseDateOfBirth(u)) return;
          a.push({
            id: `${c.id}-dob`,
            rowId: c.id,
            field: "dob",
            from: c.dob,
            to: u,
            label: `Row ${e.indexOf(c) + 1}: Date \u201C${c.dob}\u201D \u2192 \u201C${u}\u201D`,
            confidence: 0.95,
            why: "Same date written in the required DD-MM-YYYY format."
          });
        }
      }
    }
  });
  const s = e.filter((c) => {
    var o;
    return ((o = r.errors[c.id]) == null ? void 0 : o.dob) && !c.dob;
  }).map((c) => ({
    rowId: c.id,
    label: `Row ${e.indexOf(c) + 1}: ${c.name} has no date of birth`,
    action: "Ask the client for it. Age drives the premium, so it can\u2019t be guessed."
  }));
  const i = {};
  const l = e.filter((c) => {
    const o = `${c.name}|${c.dob}`;
    return i[o] ? true : (i[o] = 1, false);
  });
  return { fixes: a, unfixable: s, duplicates: l };
}
function summarizeCensusForAi(e, t) {
  if (e.length < 3) return null;
  const r = summarizeCensus(e, t);
  const a = r.relation.Employee ?? 0;
  const s = r.total - a;
  const i = e.filter((d) => d.relation === "Employee" && d.marital === "Married").length;
  const l = [];
  if (r.over60) {
    l.push(
      `${r.over60} member${r.over60 > 1 ? "s are" : " is"} over 60, so ${r.over60 > 1 ? "they need" : "needs"} a Medical Application Form and may be loaded.`
    );
  }
  if (r.total < 20) {
    l.push("Under 20 lives: every member will need a MAF.");
  }
  const c = e.filter((d) => d.gender === "Female" && d.marital === "Married").length;
  if (c / r.total > 0.25) {
    l.push(`${c} married women: maternity cover will be a large share of cost.`);
  }
  const o = Object.entries(r.category).map(([d, u]) => `${u} in Category ${d}`).join(", ");
  l.push(`Split: ${o}.`);
  return {
    headline: `${formatNumber(r.total)} lives: ${a} employees and ${s} dependants (${(s / Math.max(a, 1)).toFixed(1)} per employee). Average age ${r.avgAge.toFixed(1)}.`,
    bullets: [
      `Gender: ${r.gender.Male ?? 0} male, ${r.gender.Female ?? 0} female.`,
      `${i} of ${a} employees are married; ${(r.relation.Son ?? 0) + (r.relation.Daughter ?? 0)} children covered.`,
      ...l
    ]
  };
}
function suggestPlans(e, t, r = {}) {
  const a = e.categories.find((u) => u.letter === t);
  const s = e.census.filter((u) => u.category === t);
  if (!a || !s.length) return null;
  const i = summarizeCensus(s, e.startDate);
  const l = (s.length - (i.relation.Employee ?? 0)) / Math.max(1, i.relation.Employee ?? 1);
  const c = plans.filter((u) => u.emirates.includes(a.emirate)).map((u) => {
    const m = calculatePricing(
      {
        ...e,
        categories: [{ ...a, planId: u.id, benefits: createBenefits(), optional: {} }]
      },
      e.census
    ).categories[0];
    const f = m.premium / Math.max(1, m.members);
    let v = 0;
    const b = r.priorities ?? [];
    v += b.includes("Low cost") ? 3e4 / f : 12e3 / f;
    if (b.includes("Broad network")) {
      v += u.tier === "Comprehensive" ? 6 : u.tier === "Enhanced" ? 3 : 0;
    }
    if (b.includes("Low co-pays")) {
      v += u.opDeductible.includes("50") ? 4 : u.opDeductible.includes("75") ? 2 : 0;
    }
    if (i.avgAge > 40) {
      v += u.tier !== "Basic" ? 2 : -1;
    }
    if (r.budget && f > r.budget) {
      v -= 20;
    }
    return { plan: u, perMember: f, score: v };
  }).sort((u, m) => m.score - u.score);
  const o = c[0];
  if (!o) return null;
  const d = [];
  d.push(
    i.avgAge < 36 ? `Young group (average age ${i.avgAge.toFixed(0)})` : `Average age ${i.avgAge.toFixed(0)} benefits from a wider network`
  );
  d.push(l < 0.6 ? "mostly employee-only cover" : `${l.toFixed(1)} dependants per employee`);
  d.push(
    r.budget ? o.perMember <= r.budget ? `within your AED ${formatNumber(r.budget)} budget per member` : "closest to your budget" : `${formatAed(o.perMember, { dp: 0 })} per member`
  );
  return { planId: o.plan.id, reason: `${d[0]}, ${d[1]}; ${d[2]}.`, ranked: c };
}
function comparePlans(e, t) {
  const r = e.map(getPlan).filter((plan) => plan !== void 0);
  if (!r.length) return [];
  const a = [...r].sort((o, d) => t[o.id] - t[d.id])[0];
  const s = [...r].sort((o, d) => d.aal - o.aal)[0];
  const i = [
    `${formatTpa(a.tpa)} ${a.name} is the cheapest at ${formatAed(t[a.id], { dp: 0 })} a year for this category.`,
    `${formatTpa(s.tpa)} ${s.name} has the highest annual limit (${formatAed(s.aal, { dp: 0 })}) and ${s.scope.toLowerCase()} cover.`
  ];
  if (new Set(r.map((o) => o.scope)).size > 1) {
    i.push(`Territorial scope differs: ${r.map((o) => `${o.name} ${o.scope}`).join("; ")}.`);
  }
  if (new Set(r.map((o) => o.room)).size > 1) {
    i.push(
      `Room types differ (${r.map((o) => o.room).join(" vs ")}), which matters for in-patient stays.`
    );
  }
  return i;
}
function suggestBenefitFixes(e, t) {
  const r = [];
  e.categories.forEach((a) => {
    ;
    [
      { id: "deductible", to: "20% max AED 100" },
      { id: "drugsCopay", to: "20%" },
      { id: "dental", to: "Not covered" }
    ].forEach((i) => {
      if (a.benefits[i.id] === i.to) return;
      const l = calculatePricing(
        {
          ...e,
          categories: e.categories.map(
            (o) => o.letter === a.letter ? { ...o, benefits: { ...o.benefits, [i.id]: i.to } } : o
          )
        },
        e.census
      );
      const c = t.total - l.total;
      if (c > 500) {
        r.push({
          id: `${a.letter}-${i.id}`,
          letter: a.letter,
          benefit: i.id,
          to: i.to,
          save: c,
          text: `Change Category ${a.letter} ${(benefitOptions.find((o) => o.id === i.id)?.name ?? i.id).toLowerCase()} from \u201C${a.benefits[i.id]}\u201D to \u201C${i.to}\u201D: saves about ${formatAed(c, { dp: 0 })} a year (${formatAed(c / 12, { dp: 0 })}/month).`,
          why: `Recalculated with the same census and rating factors; only this benefit changed. Members pay more out of pocket for ${i.id === "dental" ? "dental treatment" : "each visit or prescription"}.`
        });
      }
    });
  });
  return r.sort((a, s) => s.save - a.save).slice(0, 3);
}
function forecastDependants(e, t, r = 12e3) {
  const a = e.census.filter((o) => o.relation === "Employee").length;
  const s = t.memberRows.filter((o) => o.relation !== "Employee").reduce((o, d) => o + d.premium, 0);
  const i = t.memberRows.filter((o) => o.relation === "Employee").reduce((o, d) => o + d.premium, 0);
  if (!s) return null;
  const l = r * a;
  const c = Math.min(100, Math.max(0, Math.ceil((i + s - l) / s * 20) * 5));
  return c <= 0 ? {
    share: 0,
    text: `Employer can cover dependants in full and stay within AED ${formatNumber(r)} per employee.`,
    why: `Employer cost ${formatAed(i + s, { dp: 0 })} vs budget ${formatAed(l, { dp: 0 })} (${a} employees \xD7 AED ${formatNumber(r)}).`
  } : {
    share: c,
    text: `Employees pay ${c}% of dependants\u2019 premium. Employer cost drops to about ${formatAed(i + s * (1 - c / 100), { dp: 0 })}, within an AED ${formatNumber(r)} per employee budget.`,
    why: `Employees are covered 100% by the employer (UAE requirement). Dependants\u2019 premium is ${formatAed(s, { dp: 0 })}. Budget assumed: AED ${formatNumber(r)} \xD7 ${a} employees. Change the budget to refine.`
  };
}
function flagPremium(e) {
  const t = e.premium / Math.max(1, e.members);
  const r = 3500;
  const a = 14e3;
  return t > a ? {
    level: "high",
    text: `Average premium is ${formatAed(t, { dp: 0 })} per member, above the usual ${formatAed(r, { dp: 0 })}\u2013${formatAed(a, { dp: 0 })} range for SME groups.`,
    why: "Likely causes: older members, many married women (maternity), or comprehensive plans with riders. Check the age bands and benefit loadings."
  } : t < r ? {
    level: "low",
    text: `Average premium is ${formatAed(t, { dp: 0 })} per member, below the usual range.`,
    why: "Check that every member has a date of birth and that categories have the intended plans."
  } : {
    level: "ok",
    text: `Average premium ${formatAed(t, { dp: 0 })} per member is within the expected ${formatAed(r, { dp: 0 })}\u2013${formatAed(a, { dp: 0 })} range.`,
    why: "Range from recent SME quotes for the same TPAs (sample benchmark)."
  };
}
function draftQuoteSummary(e, t) {
  if (!t) return null;
  const r = e.categories.map((s) => {
    var i;
    var l;
    return `Category ${s.letter}: ${formatTpa((i = getPlan(s.planId)) == null ? void 0 : i.tpa)} ${((l = getPlan(s.planId)) == null ? void 0 : l.name) ?? "\u2014"}`;
  }).join("; ");
  const a = summarizeCensus(e.census, e.startDate);
  return [
    `${e.company} (${e.industry}) is quoting group medical cover for ${t.members} lives starting ${formatDate(e.startDate)}.`,
    `${r}. Total annual premium ${formatAed(t.total, { dp: 0 })} including the Basmah fee and 5% VAT (${formatAed(t.total / Math.max(1, t.members), { dp: 0 })} per member).`,
    `Average age ${a.avgAge.toFixed(1)}; ${t.mafCount} member${t.mafCount === 1 ? "" : "s"} will need a MAF.${e.previouslyInsured ? ` Previously insured with ${e.previousInsurer}.` : ""}`
  ];
}
function checkSubmission(e, t) {
  var a;
  const r = [];
  if (!e.declaration) {
    r.push({ level: "blocking", text: "Declaration not ticked", step: 4 });
  }
  if (!e.attachments.some((s) => /licen/i.test(s.type ?? s.name))) {
    r.push({
      level: "warning",
      text: "Trade licence copy not attached. Underwriting usually asks for it.",
      step: 4
    });
  }
  if (e.previouslyInsured && !e.attachments.some((s) => /claims|mhd/i.test(s.type ?? s.name))) {
    r.push({
      level: "warning",
      text: `Previously insured with ${e.previousInsurer || "another insurer"} but no claims report (MHD) attached.`,
      step: 4
    });
  }
  if (t != null && t.mafCount) {
    r.push({
      level: "info",
      text: `${t.mafCount} members will need MAFs (over 60 or group under 20).`,
      step: 1
    });
  }
  if (e.contact.email && e.website && !((a = e.contact.email.split("@")[1]) != null && a.includes(e.website.replace(/^www\./, "").split(".")[0]))) {
    r.push({
      level: "warning",
      text: "Contact email domain doesn\u2019t match the company website.",
      step: 0
    });
  }
  if (e.startDate && daysBetween(today(), e.startDate) < 14) {
    r.push({
      level: "warning",
      text: `Policy starts in ${daysBetween(today(), e.startDate)} days: MAFs and underwriting may not finish in time.`,
      step: 0
    });
  }
  if (!e.notes) {
    r.push({
      level: "info",
      text: "No notes to the underwriter. Adding context (renewal, claims, urgency) speeds up review.",
      step: 4
    });
  }
  return r;
}
function summarizeQuote(e) {
  var i;
  const t = e.pricing;
  const r = quoteStatuses[e.status]?.label ?? e.status;
  const a = {
    stage: r,
    happened: "",
    next: "",
    blockers: []
  };
  if (e.maf) {
    const l = e.maf.members.filter((u) => completedMafStatuses.includes(u.status)).length;
    a.happened = `Client accepted; MAF sent to ${e.maf.members.filter((u) => u.sentOn).length} members on ${formatDate(e.maf.sentAt)}. ${l} of ${e.maf.members.length} submitted (${roundPercent(l, e.maf.members.length)}%).`;
    a.next = `Chase the remaining forms before ${formatDate(e.maf.dueDate)}, review flagged forms, then submit to underwriting.`;
    const c = e.maf.members.filter((u) => u.status === "needs_review").length;
    if (c) {
      a.blockers.push(`${c} forms need review`);
    }
    const o = e.maf.members.filter((u) => u.status === "bounced").length;
    if (o) {
      a.blockers.push(`${o} emails bounced`);
    }
    const d = e.maf.members.filter((u) => u.status === "not_sent").length;
    if (d) {
      a.blockers.push(`${d} members have no email`);
    }
  } else if (e.status === "accepted") {
    a.happened = `Client accepted the proposal (${formatAed(t == null ? void 0 : t.total, { dp: 0 })} a year).`;
    a.next = "Send Member Application Forms to every employee.";
  } else {
    if (e.status === "under_review") {
      a.happened = `Submitted version ${e.version} to underwriting; ${assistantName} asked for MAFs for members over 60.`;
      a.next = "Upload the requested MAFs, then wait for approval (usually 1 working day).";
      if (t != null && t.mafCount) {
        a.blockers.push(`${t.mafCount} MAFs requested by the underwriter`);
      }
    } else {
      if (["quoted", "proposal_sent"].includes(e.status)) {
        a.happened = `Underwriting approved indicative terms at ${formatAed(t == null ? void 0 : t.total, { dp: 0 })} a year.`;
        a.next = e.status === "quoted" ? "Send the proposal to the client." : `Follow up with ${((i = e.contact) == null ? void 0 : i.name) ?? "the client"} before ${formatDate(e.validUntil)}.`;
      } else {
        if (e.status === "draft" || e.status === "in_progress") {
          a.happened = `Quote is being prepared (step ${e.step ?? 1} of 5).`;
          a.next = "Finish the census, plans and pricing, then submit.";
        } else {
          a.happened = `Quote is ${r.toLowerCase()}.`;
          a.next = ["declined", "lost", "expired"].includes(e.status) ? "Duplicate the quote if the client wants to try again." : "Nothing needed from you right now.";
        }
      }
    }
  }
  return a;
}
var assistantName = "Sara Khan";
function summarizeMafProgress(e) {
  const t = today();
  const r = e.members.length;
  const a = e.members.filter((o) => completedMafStatuses.includes(o.status)).length;
  const s = e.members.filter((o) => ["opened", "in_progress"].includes(o.status));
  const i = e.members.filter((o) => o.status === "sent");
  const l = daysBetween(t, e.dueDate);
  const c = [...s.filter((o) => o.progress < 50), ...i];
  return {
    headline: `${a} of ${r} forms submitted (${roundPercent(a, r)}%). Due in ${l} days. At the current pace (about ${Math.max(1, Math.round(a / Math.max(1, daysBetween(e.sentAt, /* @__PURE__ */ new Date()))))} a day) you\u2019ll reach about ${Math.min(r, a + Math.round(a / Math.max(1, daysBetween(e.sentAt, /* @__PURE__ */ new Date())) * l))} by the due date.`,
    risk: `${c.length} members are at risk of missing the due date: ${i.length} haven\u2019t opened the link and ${s.filter((o) => o.progress < 50).length} started but are less than half done.`,
    action: s.length ? `Send an SMS reminder to the ${s.length} members who opened but didn\u2019t finish; SMS gets faster replies than a third email.` : "Send a reminder to members who haven\u2019t opened the link.",
    targets: s.map((o) => o.id),
    other: `${e.members.filter((o) => o.status === "bounced").length} emails bounced and ${e.members.filter((o) => o.status === "not_sent").length} members have no email: fix their contact details and resend.`
  };
}
function summarizeDisclosures(e) {
  const t = [];
  e.forEach(
    (a) => a.disclosures.forEach((s) => {
      var i;
      return t.push({
        member: a.name,
        memberId: a.id,
        who: s.who === "self" ? "Employee" : s.who === "spouse" ? "Spouse" : "Child",
        condition: s.condition,
        since: s.since,
        treatment: s.treatment,
        status: s.status,
        question: (i = defaultMafSections.find((l) => l.id === s.question)) == null ? void 0 : i.text
      });
    })
  );
  const r = {};
  t.forEach((a) => {
    const key = String(a.question);
    r[key] = (r[key] ?? 0) + 1;
  });
  return {
    rows: t,
    group: `${new Set(t.map((a) => a.memberId)).size} of ${e.filter((a) => completedMafStatuses.includes(a.status)).length} submitted forms declare a condition (${t.length} answers). ${Object.entries(
      r
    ).map(([a, s]) => `${s} \xD7 \u201C${a}\u201D`).join("; ")}.`
  };
}
function findMafMismatches(e) {
  return e.filter((t) => t.mismatch.length && completedMafStatuses.includes(t.status)).map((t) => ({
    member: t,
    issues: t.mismatch.map((r) => `${r.field}: census says ${r.census}, form says ${r.maf}`)
  }));
}

// ../health-insurance/src/features/broker-portal/services/brokerAiSnapshot.ts
function buildBrokerAiSnapshot(input) {
  const quote = restoreDates(JSON.parse(JSON.stringify(input)));
  const draft = { ...quote, address: typeof quote.address === "string" ? { line: quote.address, area: "", emirate: "", poBox: "" } : quote.address };
  const pricing = quote.pricing;
  const censusSummary = () => {
    const result = summarizeCensusForAi(quote.census, quote.startDate);
    if (result) return result;
    const stats = summarizeCensus(quote.census, quote.startDate);
    const employees = stats.relation.Employee ?? 0;
    const categories = Object.entries(stats.category).map(([category, count]) => `${category === "\u2014" ? "Unassigned" : `Cat ${category}`}: ${count}`).join(" \xB7 ");
    return {
      headline: `${stats.total} lives \xB7 ${employees} employees \xB7 ${stats.total - employees} dependants`,
      bullets: [`Gender split: ${stats.gender.Male ?? 0} Male / ${stats.gender.Female ?? 0} Female`, `Average age: ${stats.avgAge.toFixed(1)}`, categories, ...stats.total < minimumMembers ? [`MAF notice: group is under ${minimumMembers} lives.`] : [], ...stats.over60 ? [`MAF notice: ${stats.over60} over age 60.`] : []]
    };
  };
  const capture = (generate) => {
    try {
      return { status: "ready", data: generate() ?? null };
    } catch (error) {
      return { status: "unavailable", reason: error instanceof Error ? error.message : "Could not generate this AI section." };
    }
  };
  return {
    schemaVersion: 1,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    source: "health-insurance/broker-portal",
    overview: {
      quoteSummary: capture(() => draftQuoteSummary(draft, pricing)),
      overview: capture(() => summarizeQuote(quote)),
      submissionChecks: capture(() => checkSubmission(draft, pricing))
    },
    members: {
      censusSummary: capture(censusSummary),
      censusFixes: capture(() => suggestCensusFixes(quote.census, quote.categories.length)),
      mafProgress: capture(() => quote.maf ? summarizeMafProgress(quote.maf) : null),
      disclosures: capture(() => quote.maf ? summarizeDisclosures(quote.maf.members) : null),
      mismatches: capture(() => quote.maf ? findMafMismatches(quote.maf.members) : null)
    },
    benefits: {
      planSuggestions: quote.categories.map((category) => ({ category: category.letter, result: capture(() => suggestPlans(draft, category.letter, { budget: Number(quote.aiSettings?.planBudget) || null, priorities: [quote.aiSettings?.planPriority ?? "Low cost"] })) })),
      benefitSuggestions: capture(() => pricing ? suggestBenefitFixes(draft, pricing) : null)
    },
    compare: {
      categories: quote.categories.map((category) => {
        const options = (quote.planSnapshot?.generated ?? []).filter((plan) => plan.category === category.letter && plan.line.toLowerCase() === "medical" && typeof plan.annual === "number");
        return { category: category.letter, planIds: options.map((plan) => plan.id), result: capture(() => comparePlans(options.map((plan) => plan.id), Object.fromEntries(options.map((plan) => [plan.id, plan.annual])))) };
      })
    },
    pricing: {
      premiumAnalysis: capture(() => pricing ? flagPremium(pricing) : null),
      dependantForecast: capture(() => pricing ? forecastDependants(draft, pricing, quote.aiSettings?.dependantBudget === void 0 ? 12e3 : Number(quote.aiSettings.dependantBudget) || 0) : null),
      benefitSuggestions: capture(() => pricing ? suggestBenefitFixes(draft, pricing) : null),
      quoteSummary: capture(() => draftQuoteSummary(draft, pricing))
    }
  };
}
export {
  buildBrokerAiSnapshot
};
