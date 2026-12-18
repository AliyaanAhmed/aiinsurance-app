# Feature modules

Each folder owns a business area's screens. The router in `src/app/router.tsx` imports the screen implementations directly. Screen paths, route guards, and live service calls are preserved.

| Feature | Responsibility |
| --- | --- |
| `admin` | Catalogs, rules, plans, accounts, contacts, and templates |
| `analytics`, `dashboard` | Reporting and executive operations |
| `email-queues` | Email intake queue and workspace |
| `inquiry-detail` | Inquiry review, health Details, evidence, decisions, and quote workflows |
| `plans` | Plan-specific reusable content and business-rule views |
| `policies`, `policy-conversions` | Policy review and conversion workspaces |
| `products`, `quotes` | Product editors and quote workbench |
| `reinsurance` | Treaties, reinsurers, cessions, placements, and capacity checks |
| `renewals` | Renewal register and operations |
| `system` | Access denied and not found screens |

`pages` compose screens; `components` hold feature UI; `types`, `utils`, and `data` separate presentation contracts, pure logic, and fixtures when present. `inquiry-detail` has those additional boundaries because its former page mixed these responsibilities.

The explicitly protected inquiry register remains in `src/pages/inquiries/InquiryListPage.tsx`. Do not create another copy. Application chrome and shared UI remain outside features. Handwritten backend operations remain in `src/services`; generated SDK code remains in `src/generated`.
