# Backend boundary

Handwritten services call the generated Power Apps SDK clients. Generated clients remain unchanged.

- dataMappers.ts maps Dataverse records to domain contracts, including customer-only account fallback and the portal contact phone field.
- inquiriesService.ts owns core/supplementary inquiry reads, existing non-medical edits, editor choices, quotes and consequences. Core reads explicitly request the submitted customer JSON.
- medicalInquiryService.ts merges inline medical changes into a fresh inquiry record, checks for changed edited fields, resolves actual plan lookup records, recalculates rating results, and submits only changed columns. Unknown customer JSON is preserved; the development fixture is never imported.
- Other product, account/contact, admin, quote, policy, evidence, renewal, analytics and reinsurance services retain their existing responsibilities.

See [medical mappings and exceptions](../features/inquiry-detail/MEDICAL_DATA_MAPPING.md) for exact source paths, supported edits, rating rules and validation limits.
