# BuildFlow execution waves — 14 December 2026

**Repository:** ae-mak-gif/construction-os  
**Working branch:** feature/buildflow-bim-viewer  
**Status:** Active implementation; not a release sign-off.

This record tracks execution against the six delivery waves. Existing modules and data ownership are retained. Work is not marked complete merely because a page or table exists; connected workflows require authenticated end-to-end acceptance.

## Wave 1 — Critical construction workflows

| Workflow | Existing implementation baseline | Remaining execution / acceptance |
|---|---|---|
| CRM → project | Existing CRM and project pages; project records are shared through BuildFlowDataContext | Test accepted enquiry conversion, client/project association, membership and duplicate prevention in authenticated UAT. |
| Project → tasks/schedule | Existing tasks and schedule_activities modules | Test task/activity ownership, dependencies, milestones, baseline and overdue reporting against one project. |
| BOQ → procurement | Existing boq_items, purchase_requests, purchase_orders and purchase_order_items | Verify request-to-order traceability, approved BOQ references, order totals and receipt/fulfilment evidence. |
| Procurement → inventory | Existing inventory_items and inventory_transactions modules | Verify only confirmed receipts/issues change stock; reconcile PO lines, stock movements and on-hand quantities. |
| Finance → cost control | Existing invoices, payments, expenses, project_budgets and project_costs | Reconcile commitments, actuals, invoice balances and project forecast without a competing ledger. |
| Site diaries → progress | Existing site_diaries, project_updates and schedule_activities | Validate the evidence-to-progress workflow and establish explicit activity/model links only through the approved schema. |
| Risk/quality → management | Existing risks, quality_issues, inspections and safety records | Test due dates, ownership, corrective actions, escalation and dashboard/VEA source attribution. |
| Client portal | Existing portal and explicit sharing controls | Run allowed/denied external-client tests; sharing stays disabled until those tests pass. |

**Acceptance:** use the existing six-project UAT dataset and authorised role accounts. Record tester, role, commit, steps, expected/actual result and evidence. Synthetic records are not proof of real customer readiness.

## Wave 2 — BIM

### Implemented in this increment

- Added `src/lib/bim/boqMapping.ts`, a deterministic review-only candidate generator.
- Recognises a deliberately bounded unit dictionary for length, area, volume, mass, time and count.
- Converts only within the same recognised measurement dimension.
- Excludes unknown/missing units and unlike dimensions rather than guessing.
- Uses source IFC class/name/quantity metadata and BOQ item code/description to generate ranked suggestions.
- Added `BIMBOQMappingPreview` to show candidate BOQ links for the selected project's existing BOQ items.
- Connected the preview in `BIMWorkspace`; it reads only the selected project's BOQ rows from the existing organisation-scoped data context.
- The UI labels all results as suggestions and does not persist or approve mappings.
- Added Node 24 built-in test coverage and a CI step for unit compatibility, unsupported units, no-match behaviour and BOQ immutability.

### Still required

1. Generate a proper timestamped migration from the reviewed schema through the Supabase CLI after environment isolation and migration-history reconciliation.
2. Add immutable extraction-run provenance (source hash, parser/rules version, actor, timestamps, counts, warnings, partial/failure state and idempotency key).
3. Persist element-level quantity evidence against the exact model version and extraction run.
4. Implement the trusted server-side processor; reject browser-supplied quantities as authoritative.
5. Run authenticated positive/negative RLS and private-storage tests.
6. Add saved mapping proposals and reviewer/approver audit data.
7. Add model-to-schedule and model-to-progress persistence, then link approved material needs to procurement/cost views.
8. Test real IFC2x3/IFC4/IFC4.3 and BCF fixtures, browser memory and large-model performance.

## Wave 3 — VEA

- VEA is a single authenticated, organisation-scoped, read-only assistant.
- Strict Deno validation, including `vea-chat`, passed in CI run #416 on commit `a737e2d`.
- Specialist orchestration remains paused.
- Still required: authenticated runtime tests for project visibility, financial summaries, tasks, risks, source attribution, prompt/data isolation and read-only behaviour. Resolve the previously recorded UAT-01 retrieval issue before specialist reactivation.

## Wave 4 — External integrations

- Reuse the existing integration manager and connection UI.
- Test each configured integration in safe/test mode with controlled credentials and explicit failure handling.
- Complete pilot-critical email, document, accounting and payment paths only where a provider account and configuration exist.
- WhatsApp/SMS or other customer messaging must not be enabled for real recipients until sender identity, consent, templates and approval controls are verified.
- n8n remains deferred and is not a release dependency.

## Wave 5 — Release gates

1. Full CI: Deno checks, mapping safety tests, ESLint, application TypeScript, production build and dependency audits.
2. Preview: successful deployment of the latest code commit; Vercel build rate-limit failures are not accepted as deployment evidence.
3. Authenticated UAT: core workflow scenarios for each internal role.
4. Security: organisation/project isolation, RLS, storage, external-client denied-by-default and immutable source revisions.
5. Data integrity: financial totals, BOQ calculations, procurement status and inventory transaction reconciliation.
6. Regression: no breakage to previously accepted workflows.
7. Performance: dashboard, data loading, viewer cold/warm load and model processing.
8. Production readiness: reconcile Development/Production Supabase project refs and migration histories before a migration or deployment is considered.

## Wave 6 — Pilot and commercial release

- Confirm a small number of real construction pilot organisations and named role users.
- Run the pilot charter, data preparation, onboarding and support playbook.
- Demonstrate one real end-to-end project journey using customer-authorised records.
- Capture feedback, defects, adoption and support effort.
- Finalise pricing/packaging, legal/privacy documents and release decision.

## Current external dependencies

- Production Supabase URL/project reference is masked in the available Vercel environment response and has not been independently confirmed.
- BIM schema is a review-only proposal; no BIM tables or bucket have been installed.
- No trusted extraction worker is deployed.
- Latest new Vercel Preview attempt was rate-limited; the earlier READY Preview does not contain all later code.
- Authenticated role accounts and representative IFC/BCF fixtures are required for runtime acceptance.

## Change record

- No new repository, branch, Supabase project or Vercel project was created.
- No migration, Edge Function deployment, PR merge or Production deployment was performed.
- Draft PR #40 remains open and unmerged.
- Client sharing remains disabled until external access acceptance.


### Inventory issue workflow increment — 14 December 2026

- The inventory UI now supports both receipt into stock and issue to a selected project.
- Project issues use the existing `record_inventory_transaction` RPC with a negative quantity delta. The database function locks the item, checks the caller's `inventory.update` permission, rejects insufficient stock and updates on-hand quantity plus the transaction ledger atomically.
- Project inventory allocation now counts net issues (issues less recorded returns) and excludes receipts into stock, preventing received stock from being misreported as issued to a project.
- CI run #427 passed on commit `1cba0032f6e4cd84e12ccaa18659a8c411025424`: BIM-to-BOQ automated tests, Deno checks, ESLint, TypeScript, Vite production build and both dependency-security gates.
- Authenticated browser UAT is still required for receipt, issue, insufficient-stock rejection, correct project allocation and role permissions.


## Parallel execution update — 14 December 2026

### Lane A — BIM processing trust boundary

- Removed browser-side Fragments derivative upload and browser writes to processing status.
- The viewer now signs and reads only the immutable IFC source. Geometry conversion and quantity preview remain session-local; they are not saved as trusted project data.
- Hardened the review-only BIM schema proposal: authenticated users cannot update processing status, processing errors, processed timestamps or derivative paths; derivative storage writes are service-worker-only.
- Tightened BIM-to-BOQ proposal policies: authenticated users can create/review suggestions, but cannot set `approved_by` or directly transition a mapping to approved.
- Added a dedicated `approve_bim_boq_link` RPC design that checks authenticated user permission, project access and current mapping state, and writes only the mapping decision—not BOQ quantities or rates.

### Lane B — BIM to schedule coordination

- Added `src/lib/bim/scheduleMapping.ts`, a conservative description-based suggestion engine.
- Added `BIMScheduleLinkPreview` in the BIM workspace, scoped to schedule activities belonging to the selected model's project.
- Added automated tests for matching, unrelated descriptions, no-match cases and source-record immutability.
- Added a CI step for the schedule-link safety tests.
- The preview does not save schedule links or change programme dates, dependencies, status or progress.

### Lane C — VEA executive context

- VEA now includes purchase-order line items in its executive context, resolving them through purchase orders visible to the authenticated caller and the caller's authorised project IDs.
- VEA now includes project calendar events in the compact context.
- If no authorised projects are returned, purchase-order line items are fail-closed to an empty set rather than querying organisation-wide rows.
- The VEA remains read-only, single-assistant and specialist orchestration remains paused.

### Additional remaining work

1. Implement and fixture-test the trusted IFC processor. The processor must hash the original source, verify parser/rules versions, write extraction manifests and measurements with service-role privileges, and never accept browser-supplied measurements as authoritative.
2. Complete the extraction request queue worker and retry/idempotency handling.
3. Add authenticated runtime tests for the new BIM approval RPC and schedule-link permissions.
4. Complete persisted BIM-to-schedule and progress links after schema approval and migration.
5. Add VEA authenticated runtime test coverage for project isolation, procurement line-item scoping, calendar context, missing-data language and read-only behaviour.
6. Complete integrated end-to-end acceptance across Finance, Projects, Site and Procurement roles.

**Current verification boundary:** the latest source commit is undergoing CI after these changes. The previous successful CI run #429 validates the prior implementation only; it does not validate the new local-only BIM viewer, schedule-link preview or VEA context changes. No migration, Edge Function deployment, PR merge or Production deployment has been performed.


## Integrated execution verification — 14 December 2026

- Corrected the BIM workspace to require the immutable IFC source URL before opening the viewer. Unverified browser-generated derivatives are no longer loaded or written.
- The uploader retains permission to complete only the initial source upload status transition; authenticated users cannot change extraction/processing status, errors, processed timestamps or derivative paths.
- The VEA context now includes project costs and finance transactions, preserves project IDs on records, and explicitly warns the model not to double-count overlapping finance sources.
- All project-scoped supplementary reads fail closed when the authenticated context returns no authorised project IDs. Purchase-order line items are resolved only through the caller-visible purchase orders for those project IDs.
- CI run #451 passed on commit `d02974d329a98f51e404a395c99e988b9d0f363c`: BIM-to-BOQ tests, BIM-to-schedule tests, Deno Edge Function checks, ESLint, application TypeScript, Vite production build, production dependency audit and moderate-and-above full dependency audit.
- Run details: https://github.com/ae-mak-gif/construction-os/actions/runs/49281974876

**Still not complete:** the trusted IFC parser/worker, runtime role/tenant tests, persisted BIM schedule and progress links, actual authenticated VEA tests, and end-to-end role UAT. CI success is not a database, Preview, Production or pilot sign-off.
