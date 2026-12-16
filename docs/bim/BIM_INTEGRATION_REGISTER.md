# BuildFlow BIM — integration register

**Principle:** BIM provides model-derived context to existing BuildFlow workflows. It does not create duplicate project, BOQ, procurement, finance or schedule ledgers.

| BuildFlow capability | Existing source of truth | BIM extension | MVP acceptance | Delivery status |
|---|---|---|---|
| Organisation and access | Existing organisation membership, roles and RLS | BIM-specific permission keys and project-scoped policies | Gate A | SQL proposal prepared; dev migration and positive/negative RLS tests pending |
| Projects | projects | Attach model register and disciplines to project | Gate A | Workspace and project-scoped register implemented in code; DB migration pending |
| Documents | project_documents and existing private document storage | Link source IFC, derived Fragments, BCF and revision metadata; retain a separate private BIM bucket | Gate A/B | IFC upload/version UI and private derivative workflow implemented in code; storage policy not applied |
| BOQ and estimating | boq_items and existing estimate records | Element-to-BOQ mappings, extracted quantities and review status | Gate C | Not yet implemented; next commercial integration package |
| Cost control | project_budgets, project_costs and existing finance records | Compare approved model-derived quantities with existing budget/cost records | Gate C | Not yet implemented; depends on approved quantities and existing cost links |
| Procurement | purchase_requests, purchase_orders, purchase_order_items and inventory records | Suggest materials/quantities and connect to existing procurement transactions | Gate C | Not yet implemented; follows BOQ/quantity mapping |
| Schedule | schedule_activities and dependencies | Link model elements to activities and planned dates | Gate C | Not yet implemented |
| Site progress | site_diaries and project_updates | Record model-linked physical progress with source and date | Gate C | Not yet implemented |
| Risk and quality | risks, quality_issues, inspections and RFIs | Link issues and observations to model/version and element GlobalIds | Later MVP increment | BIM design issue register, status tracking and comments implemented in code; integration to existing quality/RFI ledgers pending |
| VEA | Existing executive orchestrator and specialist workflows | Read-only model, commercial and delivery analysis | Gate D | Not yet implemented; follows trusted element/quantity extraction and cross-module links |
| Client portal | Existing client portal and explicit sharing rules | Later, explicitly shared model views only; no internal BIM permissions inherited | Separate security gate | Deferred until internal BIM access tests pass |

## Data ownership rules

1. BuildFlow Projects owns project identity and project membership.
2. BIM models own model metadata, source versions and element references.
3. BOQ owns commercial item descriptions, units, rates and approved quantities.
4. Cost Control owns budgets, commitments, actuals and forecasts.
5. Procurement owns requests, orders, receipts and supplier records.
6. Scheduling owns programme activities, dependencies and baselines.
7. Site reporting owns site diary and field observations.
8. VEA consumes authorised data and returns attributed analysis; it does not become the source of truth for source records.

## Integration order

- First: project/document access and model register.
- Second: viewer, component properties and extraction.
- Third: BOQ mapping with human approval.
- Fourth: schedule and site progress.
- Fifth: procurement/cost impact analysis.
- Sixth: BCF/IDS and VEA intelligence.
- Later: client model sharing, advanced clash detection, 4D simulation and digital-twin functions.


## Current implementation status — 14 December 2026

- PR #39: BIM workspace, project-scoped model register, review-only schema proposal, integration register and acceptance tests.
- PR #40: That Open Engine viewer prototype, IFC-to-Fragments conversion, private derivative path, model revision history, element property inspection, model-linked issue register/comments and native BCF import/export prototype.
- Vercel Preview build: passed for the viewer/BCF branch; real browser rendering and BCF round-trip tests remain outstanding.
- Supabase: no BIM migration, table, policy or storage bucket has been applied. The active BuildFlow Main project has no separate development branch yet.

## Immediate next implementation gates

1. Continue in the existing BuildFlow repository, existing Vercel project and sole BuildFlow Main Supabase project. Do not create another project, database or BIM-specific branch.
2. Keep the BIM work on the already-existing BIM development branch/PR chain, which is descended from the current BuildFlow integration baseline; no new branch is required.
3. Finish the additive migration and security review against the live schema. Before applying it, verify that Vercel Production cannot write to the same Supabase project; the sole database must not be treated as an isolated Development target until that is proven.
4. Once the target is confirmed as Development-only and the migration history is reconciled, generate the migration using the Supabase CLI, apply it to the existing project and run authenticated role/tenant isolation and private storage tests.
5. Upload representative IFC2x3, IFC4 and IFC4.3 files; validate conversion, model selection, property inspection, derivative persistence and revision viewing.
6. Validate BCF 2.1/3.0 import and BCF 3.0 export against external sample packages.
7. Build trusted component/quantity extraction, then connect reviewed quantities to existing BOQ records.


## Delivery alignment update — 14 December 2026

- User direction: keep all BIM development inside the existing BuildFlow project and existing main development workflow. No new Supabase project, Vercel project or development branch is to be created.
- Active BIM code continues on the already-existing `feature/buildflow-bim-viewer` branch and Draft PR #40, stacked on BIM foundation PR #39. This branch already contains the existing `integration/first-market-mvp-workflows` baseline; no new branch was created for this instruction.
- Sole Supabase project `BuildFlow Main` (`amqknbijdjpcapwkeyyh`) currently has 70 migration-ledger entries and zero BIM tables. No BIM migration or storage bucket has been applied.
- The schema proposal has been corrected for permission-catalog registration, column-level grants, cross-project foreign-key integrity, shared schedule-link visibility and immutable source storage. Initial upload completion/failure is restricted to the original uploader; any authorised BIM uploader in the same project may create the reusable derivative without changing source metadata.
- The existing BuildFlow Main project is the only backend. Vercel Production database isolation is not proven from the available configuration evidence; do not apply the BIM migration until this is resolved.
- BIM is Checkpoint 4 of the eight-checkpoint roadmap. BIM implementation may proceed in parallel, while acceptance remains sequential and does not bypass earlier checkpoint gates.


## Quantity preview increment — 14 December 2026

- Added a bounded browser-side quantity preview using the loaded That Open Fragments model.
- Reads geometry-bearing elements in batches of 200 and scans at most 10,000 elements per preview.
- Displays total/scanned element counts, class counts, elements with quantity sets and sample Qto values where the IFC contains them.
- The preview is explicitly non-persistent. It does not insert into bim_elements, alter boq_items, change costs or create procurement/inventory records.
- Quantity unit references are displayed only when available; unit normalisation, full extraction, durable provenance and trusted persistence remain open.
- The viewer remains useful if the source IFC has geometry but no exported quantity sets; it must not infer commercial quantities from geometry in this preview increment.


## Isolated Development migration preparation — 16 December 2026

- Preparation plan: `docs/bim/BIM_DEVELOPMENT_MIGRATION_PREPARATION.md`.
- Current BuildFlow Main has no Supabase Development branches and no BIM-specific public tables. The unified Vercel Preview still points to BuildFlow Main, so it is not a separate database environment.
- The existing BIM SQL proposals remain review-only. No BIM migration, bucket, or storage policy has been applied to Main.
- The preferred next target is a Supabase Development branch inside the existing BuildFlow Main project, subject to an exact cost quote and explicit cost acceptance. A separate Development project is the fallback. No new project/branch is created as part of preparation.
- Free-plan recovery procedure: `docs/operations/BUILDFLOW_FREE_TIER_BACKUP_RESTORE_RUNBOOK.md`. Logical database export and Storage object backup remain unverified; an isolated restore rehearsal awaits a Development target.
