# Medical AI JSON integration

The health insurance project's `src/features/broker-portal/services/brokerAiSnapshot.ts` calls its existing summary functions. Both quote submission and `syncBrokerInquiryDetails` save the result at `aur_customer_data.aiSnapshot`.

| JSON section | Workspace panel | Content |
| --- | --- | --- |
| `overview` | Overview | Quote summary, quote stage, submission checks |
| `members` | Members | Census summary/fixes, MAF progress, disclosures, mismatches |
| `benefits` | Plan & Benefits | Suggestions for each category and benefit suggestions |
| `compare` | Compare Plans and comparison dialog | Saved comparison findings per category |
| `pricing` | Pricing | Premium analysis, dependant forecast, benefit suggestions, quote summary |

Each snapshot includes a schema version, generation time, and source. Individual results contain `status` and `data`, or an unavailable reason when required input is missing. Optional MAF results are empty when no MAF record exists. Recommendation budget, priority, and dependant budget are saved as `quote.aiSettings` and used by the snapshot builder.

The workspace displays persisted results in preference to generating replacements. Existing group inquiries without snapshots use the same source functions against their saved quote JSON. Saving customer data from the workspace refreshes and persists the snapshot after pricing and plan changes. Underwriting action changes alone do not rewrite customer JSON. Reading a record does not write to Dataverse.

The existing `aiEvaluationJsonResponse` remains visible alongside relevant broker summaries; it contains separate extracted underwriting findings and evidence.

The generated module is committed so this app has no runtime dependency on another local folder. To refresh it after changes to the source summary functions:

```powershell
node scripts/sync-medical-ai.mjs "C:\Users\AFZAL COMPUTERS\health-insurance"
```

Checks:

```powershell
npm.cmd run typecheck
npm.cmd run test:medical
node scripts/test-medical-ai-render.mjs
```

These checks use local fixtures and SDK doubles. They verify snapshot content, legacy rendering in all five tabs, updated plan summaries, date serialization, and JSON persistence without writing live records. Deployment and an authenticated live submission must be checked in the running environments.
