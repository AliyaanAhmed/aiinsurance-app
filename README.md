# InsureAI Insurance Workspace

React 19, TypeScript, Vite, Tailwind, and Microsoft Power Apps Code App SDK. The application reads and updates existing Dataverse insurance records through generated SDK services and handwritten application services.

## Run and validate

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run test:inquiries
npm run test:evidence
npm run lint
```

Development runs at `http://localhost:3000`. On Windows PowerShell with script execution disabled, use `npm.cmd` in place of `npm`. A plain browser preview does not supply a Power Apps authenticated SDK session; live data operations require the configured host and environment. No credentials or demo records are seeded by these commands.

The refactor was validated with Node 24. Type checking, production build, inquiry regression tests, and the existing evidence tests pass. Full lint retains two pre-existing errors: an unnecessary regex escape in `features/admin/pages/DocumentTemplatesPage.tsx` and an unused catch binding in `services/analyticsService.ts`. Existing hook dependency warnings also remain. Vite reports large bundle chunks; no dependencies or bundling policy were changed.

A one-time comparison against the original revision confirmed unchanged implementations in 46 relocated modules, unchanged content in 142 protected files, all seven non-Details tabs, all 51 extracted or retained workspace functions, and all 42 domain declarations. Temporary migration and comparison scripts were removed after validation; the mapping and evidence regression tests remain available through npm.

## Implemented source structure

```text
src/
  app/                     Application root, providers, and route composition
  components/
    layout/                Existing Sidebar, TopHeader, AppShell, PageHeader
    system/                Shared route guard and scroll behavior
    ui/                    Existing themed, reusable UI primitives
  domain/
    app.ts                 Compatibility exports for existing type imports
    <business-area>/types.ts  Domain-owned TypeScript contracts
  features/
    admin/pages/           Catalog, plans, rules, parties, and template screens
    analytics/pages/
    dashboard/pages/
    email-queues/pages/
    inquiry-detail/
      pages/               Inquiry workspace orchestration and legacy detail screen
      components/          Inquiry-specific panels, editors, evidence, and dialogs
        health/            Group medical Details subsections
      data/                Development fixture and verified broker rating rules
      types/               Editor state and medical quote display contracts
      utils/               Form/save mapping, email parsing, action helpers
    plans/components/      Plan contents and business-rule components
    policies/pages/
    policy-conversions/pages/
    products/pages/
    quotes/pages/
    reinsurance/pages/
    renewals/pages/
    system/pages/
  generated/               Power Apps SDK output; unchanged by this refactor
  hooks/                   Shared async data, role, theme, and refresh hooks
  lib/                     Existing formatting, parsing, document/PDF, and domain helpers
  pages/inquiries/InquiryListPage.tsx  Protected All Inquiries implementation
  services/                Handwritten backend operations and Dataverse mappings
  styles/                  Existing global styles and theme variables
scripts/
  test-inquiry-workspace.mjs  Inquiry mapping and sample-isolation regression tests
  test-document-evidence.mjs  Existing evidence/PDF/flow regression tests
  medical-quote-preview.*     Development-only medical quote visual harness
```

Feature ownership follows the separation used by the Takaful reference project, adapted to this app's routes, components, SDK, and existing business logic. The All Inquiries source remains at its original path to preserve the explicit UI and behavior restriction. Other screen implementations moved to feature folders and their imports were updated; routes and screen behavior were retained.

## Data boundaries

```text
Route -> feature page -> shared hooks -> handwritten service
                                      -> generated Power Apps service -> Dataverse
                                                   |
                  feature components <- mapped domain contracts
```

`services/dataMappers.ts` still owns Dataverse-to-domain conversion. `services/inquiriesService.ts` still owns inquiry reads, updates, choice options, quotes, consequences, and related operations. The generated SDK remains unchanged. Medical updates use the handwritten medical inquiry service and the existing lookup/choice conventions.

The former single `domain/app.ts` contract file is split by business area. Its type-only exports preserve existing consumers. Cross-domain references remain type imports; this split introduces no runtime code.

Inquiry form initialization and save-payload construction now live in `features/inquiry-detail/utils/inquiryForm.ts`, extracted without changing their conversions or fields. Action helpers and email parsing have their own modules. Route state and existing asynchronous workflows remain in the workspace page. Shared hooks stay shared; feature components do not call generated services directly.

## Health inquiry Details integration

Opening a health or medical insurance inquiry uses the existing workspace and primary tabs. Only its Details body receives the supplied group medical structure:

| Details subsection | Content |
| --- | --- |
| Overview | Compact company/contact fields, employee metric pills, coverage fields, underwriting action first in the right column, and pale premium breakdown |
| Members | Census metadata and table, individual member details, member pricing |
| Plan & Benefits | Selected-plan spotlight and a 5:7 split of specifications and grouped benefits |
| Compare Plans | Finalized-plan spotlight and six price-ordered option cards with working provider filters |
| Pricing | Composition bar, compact calculation/breakdown, rating metric pills, category/rate/commission tables, and inline pricing inputs |
| Submission | Quote spotlight, grouped workflow and UTC timestamps, optional-field disclosure, and a content-height identifiers card with expandable/copyable UUIDs |

The health inquiry hero retains the existing actions and workflow stepper and adds an expandable quote-details drawer. Details links such as View Members, View Benefits, Compare plans, and View Full Pricing navigate within the nested Details tabs. The keyboard-accessible Radix tab primitives and horizontal table scrolling are reused.

The group quote panels now map the actual inquiry and saved broker JSON. Edit Inquiry enables inline editing across all six nested tabs; each tab also has Edit, Save and Reset controls. The separate legacy Inquiry Details edit block has been removed. Mapping, recalculation, table ownership, read-only fields and remaining unmapped fields are documented in [the medical field mapping report](src/features/inquiry-detail/MEDICAL_DATA_MAPPING.md).

The HTML fixture is used only by the development preview and tests. Production never uses it as a data or persistence fallback.

## Visual review

With the dev server running, open:

```text
http://localhost:3000/scripts/medical-quote-preview.html
```

This development-only page exercises the real new medical quote components with isolated sample data. It provides light/dark and 390px iframe controls. It makes no backend calls and is not imported by the production application or included as a production route. Live inquiry saves and authenticated end-to-end workflows still need verification in the configured Power Apps environment.

## Development conventions

- Put a screen and its private components inside its owning feature. Add feature-local `hooks`, `utils`, `types`, or `data` only when needed.
- Keep reusable primitives in `components/ui`, application chrome in `components/layout`, and global tokens in `styles`. Do not copy the HTML's CDN, font imports, palette, or inline scripts into the application.
- Keep backend reads, writes, mappings, and SDK integration in `services` and `generated`. Do not let a demo fixture become a persistence fallback.
- Use domain contracts from their owning `domain/<area>/types` module for new code. Existing imports from `domain/app` remain valid.
- Preserve option-set numbers, lookup IDs, zero values, member identity matching, and existing save paths during future extraction work.
- Put component-specific CSS beside its component, as with `DocumentEvidence.css`. The new medical components use the existing semantic Tailwind tokens and need no global stylesheet changes.

See [feature documentation](src/features/README.md), [inquiry implementation](src/features/inquiry-detail/README.md), [domain contracts](src/domain/README.md), and [service boundaries](src/services/README.md). Existing design, datasource, and workflow guides at the repository root provide additional background; this README describes the current source layout.
