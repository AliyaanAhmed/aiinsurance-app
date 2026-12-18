# Inquiry detail feature

The active route is pages/InquiryWorkspacePage.tsx. It retains the original core/supplementary loading, primary tabs, consequences, email composition, quote operations, notifications and dialogs. The sidebar, app header and global theme are unchanged.

Medical Details uses components/health with six inline-editable panels. MedicalQuoteDetails owns draft state, tab controls, member/category selectors and save/reset handling. MedicalEditingContext supplies bound inputs to the existing field layouts. The route's global Edit Inquiry, Save Inquiry and Cancel actions delegate to this editor for health inquiries.

utils/medicalWorkspace.ts adapts actual inquiry/customer JSON and records the editable source paths. utils/medicalRecalculation.ts uses the verified broker rating catalogue in data/medicalRatingCatalog.ts. services/medicalInquiryService.ts owns fresh-read merge, validation and persistence. Generated SDK files are unchanged.

See [the complete mapping and exceptions report](MEDICAL_DATA_MAPPING.md), including fields without a relevant backend source and the distinction between a customer account and a broker account.

The fixture data/medicalQuote.sample.ts is used only by scripts/medical-quote-preview.tsx and tests. The development preview shows the real panel components without backend calls; it does not verify authenticated saves.

Validation: npm run typecheck, npm run build, npm run test:medical, npm run test:inquiries and npm run test:evidence. The medical suite replaces the SDK with doubles and checks mapping, rating, mirrors, data preservation, conflicts, minimal patches, plan resolution and failed saves.
