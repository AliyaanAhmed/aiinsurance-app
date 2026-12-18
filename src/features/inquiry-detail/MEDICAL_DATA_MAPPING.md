# Medical inquiry field mapping

The production Details panels use the opened inquiry. `medicalQuote.sample.ts` is used only by the development preview and regression tests. Missing data displays “Not provided”; census/category/option collections stay empty when the backend does not supply them.

The contract was verified against `health-insurance/src/features/broker-portal/services/brokerQuoteDataverse.ts`, its `quotePayload`, `model/pricing.ts`, `model/quotePlans.ts`, and `data/planCatalog.ts`. No reference project files were changed.

## Relevant tables and ownership

| Table | Existing relationship and use |
| --- | --- |
| `aur_quoteses` | The inquiry, its choice fields, name, plan details, underwriter actions, base/gross/charged premiums, TPA/network, and `aur_customer_data`. The latter is a JSON column, not a separate customer table. |
| `contacts` | Inquiry `_aur_contact_value`: name, email, mobile/telephone, job title. The portal also writes `address1_telephone1`, now included in phone fallback. Saved applicant/company-contact snapshots take priority; linked contact fills missing display values. Editing the inquiry updates its snapshots, not the shared contact master. |
| `accounts` | Existing inquiry account relationship. Company fallback uses name, industry, website, employee count and address only when `aur_account_type = 751820001` (Customer). A Broker (`751820000`) is never presented as the insured company. Account master records are not overwritten by inquiry edits. |
| `aur_productses` | Existing product lookup and name resolution. The submitted product/base premium snapshot remains historical; edits do not change a shared product price or convert a medical inquiry to another insurance product. |
| `aur_plans` | Existing selected plan lookup. A changed category plan resolves by product ID plus exact plan name, requires one result, updates selected-plan mirrors, and binds the first category's plan to the inquiry. Missing/ambiguous records fail before any write; the editor does not create catalogue records. |
| `aur_quotes`, `aur_quotes_detailses` | Existing Quotes and AI/business-rule result tabs retain their original mapped records and handlers. Rule-response records are not treated as census or rating inputs. |
| `aur_plan_details_extractions` | Existing quote workbench owns uploaded-plan AI comparisons. Its free-form extraction responses are not interpreted as structured group rating options. |

## Details panels

Paths below are relative to `aur_customer_data` unless prefixed with a table/column name.

| Panel | Sources and saves |
| --- | --- |
| Overview / Company | `quote.company`, `industry`, `tradeLicence`, `licenceExpiry`, `regEmirate`, `website`, `address.{line,area,emirate,poBox}`, `startDate`, `endDate`; `aur_quoteses.aur_name`, `aur_plan_details`, `aur_inquiry_type`, `statuscode`. Product/plan names use existing lookup resolution. |
| Overview / Applicant & Contact | `applicant.{fullName,email,mobile,insured}`, `quote.contact.{name,title,email,phone}`; linked contact fallbacks described above. Applicant and company contact remain separate people when their values differ. |
| Overview / Employees & Coverage | Editable `quote.totalEmployees`, `eligibleEmployees`; census/priced member counts are derived. Coverage comes from the selected category's saved `quote.pricing.categories[].plan` snapshot: network, annual limit, scope, room; TPA/network also use inquiry fields. |
| Overview / Underwriting | `aur_underwriter_action_status` and `aur_underwriter_sub_action`, using existing action/subaction codes. Included in Save Inquiry, Save Action, and Overview Save Tab. |
| Members | Every `quote.census[]` member (fallback `members[]`): name, employee number, relationship, DOB, gender, marital status, nationality, visa emirate, category, HSB/LSB. The selector exposes every profile. Pricing and annual rates match stored member IDs; names are used only for unique matches. Census file name/size come from `quote.censusFile`. Member IDs are read-only. Census edits synchronize `members[]` aliases while retaining unknown properties. |
| Plan & Benefits | Category selector exposes all `quote.categories[]`. Editable plan selection, emirate, `benefits.{deductible,drugsLimit,drugsCopay,diagCopay,maternity,matCopay,dental,optical}`, and optional benefit flags. Specifications use the category's saved priced-plan snapshot. Shared catalogue specifications are read-only. |
| Compare Plans | All `quote.planSnapshot.generated[]` and `finalized[]`, with their actual IDs/categories/lines/providers/coverage/premiums. Editing enables category plan selection from supported medical options. Prices are calculation outputs. Stable plan identities preserve the selected badge when optional cover makes finalized pricing differ from the generated base offer. |
| Pricing | `premium`, `pricingBreakdown`, `quote.pricing`, product/plan snapshots, and actual inquiry amounts. Editable base premium, network adjustment percent/amount, VAT percent, commission percent and dependant contribution value. Category, rate, commission and breakdown tables show every saved row. Derived premiums/totals/counts are read-only. Network adjustments remain informational, matching the portal; they are never added a second time. Dependant contribution is recorded but is not charged by the portal's rating algorithm. |
| Submission | Quote ID (`quote.id`/`brokerQuoteId`), sequence (`quote.seq`), status/step, UTC timestamps, declaration, lines, emirate, prior insurance/insurer/policy end, sales agent, notes, attachment metadata, schema/type/product group and Dataverse/product/plan IDs. Declaration, emirate, prior-cover fields, sales agent and notes are editable. IDs, workflow state, schema, timestamps and uploaded-file metadata are read-only. |

Legacy individual-health records also display their existing applicant DOB/age/gender/marital/salary/reference-premium fields, member details and coverage/residency fields. They are not converted into group medical records; group-only edits stay unavailable when `recordType` is not `BrokerGroupQuote`.

## Fields deliberately not mapped or not freely editable

| Panel / field | Reason |
| --- | --- |
| Overview / **Underwriter Notes** | No dedicated underwriting-notes column or verified save contract exists in the generated inquiry schema. Remains read-only and empty. General submission notes are separately mapped to `quote.notes`; AI/risk summaries are not reused as underwriting notes. |
| Overview / Trade Licence, Licence Expiry for an account-only record | Accounts have no verified trade-licence fields in this SDK. The portal JSON fields are used when present; account number is not substituted for trade licence. |
| Members / **MAF Verified** | A rating `maf` flag means MAF is required, not verified. The verified badge appears only for an explicit member `mafStatus = submitted`; absent verification is not fabricated. |
| Plan & Benefits / specifications, Pricing / factors and totals | Read-only catalogue snapshots or calculated outputs, not independent editable text values. Change the plan/member/benefit/rating inputs to update them. Unknown plan factors or unsupported rating values block recalculation instead of producing invented prices. |
| Submission / IDs, workflow state, timestamps, attachments | Relevant mapped system/audit/file values, not ordinary text edits. File names are not editable substitutes for a real upload. |
| Any panel / absent fields | Remain missing rather than taking values from the HTML sample, unrelated records, or a different inquiry. |

## Save and calculation behavior

Edit Inquiry enables inline inputs across all six tabs. Each tab also has independent Edit, Save Tab and Reset Tab controls. Drafts survive nested and primary tab changes; global Cancel discards all drafts. Save failures preserve edits and display an error. Changes update the displayed inquiry/header and dependent results after saving.

The service reads the current inquiry before saving, checks edited values/member identities against the original baseline, merges only touched fields, preserves unknown JSON keys, and patches only changed inquiry columns. This detects edits already present at read time; the generated SDK has no exposed conditional `If-Match` update option, so it is not an atomic multi-user transaction.

Rating changes use the portal's age bands, gender/plan/emirate/industry/volume factors, benefit loadings, AED 37/member ICP fee, VAT on premium plus fee, and whole-dirham charged total. Saved plan factors take priority for the same plan. Notes/contact-only changes do not re-rate historical quotes. Medical generated options use default benefits as in `estimateMedicalPlan`; finalized pricing includes selected benefits. Old AI final-premium synchronization is skipped for broker group quotes so that a stale AI response cannot overwrite their calculated charge.

`npm run test:medical` uses SDK doubles only: it cannot contact Dataverse. Authenticated backend round-trip verification still needs the configured Power Apps session; no live customer records were modified while implementing or testing this change.

## Census CSV download

The census filename in Members is a download button. Each click reads the current inquiry's `aur_customer_data` from Dataverse and exports `quote.census[]` (fallback `members[]`) with the broker template's ten columns. The CSV uses the saved `quote.censusFile.name`, with a `.csv` extension, UTF-8 BOM, escaped cells and spreadsheet formula protection. Saved member edits are included; unsaved drafts and the development sample are not exported. Read failures and absent member rows display an error and allow retry.

The portal stores filename/size and parsed member records, not the original uploaded file bytes. This download reconstructs the census from those saved records; it does not claim to retrieve the original upload byte-for-byte. Original file-size metadata remains historical.
