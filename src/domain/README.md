# Domain contracts

The original `app.ts` declarations now belong to business-area `types.ts` files: `shared`, `admin`, `products`, `inquiries`, `quotes`, `policies`, `policy-conversions`, `renewals`, `reinsurance`, `business-rules`, `templates`, `dashboard`, `analytics`, and `email-queues`.

`app.ts` re-exports all existing names using type-only exports, so current screens and services keep their existing contract. Declarations, optional fields, union values, and names were preserved. Type-only cross-domain imports carry no runtime dependency.

These contracts represent the application's existing mapped view of Dataverse. Generated Dataverse models remain in `src/generated/models`. New group quote demo display contracts live inside the inquiry feature and do not claim a new backend schema.
