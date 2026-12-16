# BuildFlow — Eight-Checkpoint Roadmap and Parallel Execution Register

**Status date:** 16 December 2026  
**Working product name:** BuildFlow (internal name; do not rename project assets without approval)  
**Repository:** `ae-mak-gif/construction-os`  
**Unified MVP Preview branch:** `integration/unified-market-mvp-preview`  
**Candidate reference:** the integration branch is retained as source evidence; the separate `reconciliation/buildflow-mainline-2026-12-16` branch is the main-based reconciliation workspace.  
**Environment policy:** Development and Preview only. Production remains protected.

This document is the canonical engineering execution register for the eight mandatory BuildFlow checkpoints. Supporting release checklists and UAT documents provide evidence and detailed test cases; they do not replace or reorder these checkpoints.

## Governing execution rules

1. Exactly eight mandatory checkpoints exist, in the order below.
2. Checkpoint acceptance is sequential. A checkpoint cannot be signed off until every preceding checkpoint has been accepted with evidence.
3. Development work may run concurrently across isolated workstreams. Parallel implementation does not imply parallel acceptance or permission to bypass dependencies.
4. No Production deployment, Production database/schema/data change, Production environment-variable change, migration replay, or PR merge is authorised by this plan.
5. GitHub is the source of truth for code and migration files; Supabase is the source of truth for live database state.
6. No schema change is made until its migration history, dependency order, RLS, rollback implications and Development target are verified.
7. n8n is an optional internal orchestration layer, not a second database, identity provider, permission engine, or substitute for BuildFlow product functionality.
8. Every work item must have an owner/workstream, a test, evidence, and a recorded status. Unknown or untested behaviour is not marked complete.

## Current verified position

- The unified candidate is Draft PR #42: https://github.com/ae-mak-gif/construction-os/pull/42.
- Candidate branch: `integration/unified-market-mvp-preview`, based on the current BIM viewer implementation and carrying the first-market MVP baseline.
- Candidate commit at initial assembly: `4976d8e9353fcf446a2e9534527cf32ef1446709`. Two follow-on code fixes were committed on 15 December 2026: live Communications hydration (`9afcd7ab938f5f5030b04850aa6e7abd8acac3dd`) and stale client-portal project response isolation (`4bea6021761f9f3633e56bc0d914406108cefcf5`).
- CI run #454 passed on the initial candidate; follow-on CI run #459 passed all checks after the two workflow fixes. The current Preview for head `db45432862c752125018284b144c8411b565481f` is READY: https://construction-rb0wfbe6i-aemakazhe-9121s-projects.vercel.app.
- The earlier Preview URLs are superseded by the current READY Preview above.
- Checkpoint 1 remains accepted as the existing delivery baseline. Do not restart foundation audits; reopen only for a verified defect or a release-blocking workflow impact.
- Client portal document/financial sharing code and Resend/Google integration hardening are present in the candidate source. External sharing switches remain OFF; customer email sending remains gated on an organisation-owned verified sender.
- BIM source conversion remains browser-session-local. No BIM migration, storage-policy change, Production deployment or PR merge has been performed.
- Authenticated role-based browser UAT, real IFC/BCF fixtures, VEA runtime acceptance, backup/restore evidence and release gates remain outstanding.

## Eight mandatory checkpoints

### 1. Application foundation, security and environments
**Status: DONE* — accepted existing baseline; no repeat audit.**

Scope:
- Authentication, profiles, organisation membership, RBAC, RLS and tenant isolation.
- Strict Development / Preview / Production separation.
- Schema integrity, migration reconciliation, reproducible migrations and safe release process.
- Git branches, pull requests, CI/CD, review gates and dependency/security checks.
- Audit trails, secure error handling, secret management and least privilege.

Reopen only if a verified defect or a release-blocking workflow impact is found. Preserve the existing environment, migration and security controls; do not repeat completed foundation work merely to refresh evidence.

### 2. Core construction modules and operational capabilities
**Status: IN PROGRESS — broad implementation exists; module-level browser acceptance is incomplete.**

Modules:
- Dashboard; CRM; Projects; Tasks/Programme; BOQ/Estimates; Procurement/Suppliers; Inventory; Finance; Risk & Quality; Equipment; HR & Staff; Workshop; Documents; Communications; Client Portal; Reports.

For every applicable module verify:
- Create, read, update and delete/archive behaviour; forms and validation; persistence; search/filter; loading, empty and error states; permissions; auditability; responsive behaviour.
- No misleading controls, dead buttons, fake data fallbacks, non-existent workflows or unsupported status claims.
- Business calculations and status transitions are consistent across Dashboard, Projects, Finance and Reports.

Acceptance evidence:
- A module-by-module control inventory and test matrix.
- Successful authorised actions and denied unauthorised actions.
- Persisted records verified after refresh and through the relevant related module.
- No critical or high-severity functional defects.

### 3. Integrated construction workflows and project control
**Status: IN PROGRESS — several backend flows tested; complete browser journeys remain outstanding.**

Required connected flow:
- CRM/enquiry → client → project → BOQ/budget → programme → procurement request/approval/PO → supplier delivery/receiving → inventory/material issue → labour/equipment allocation → site execution → quality/safety → variations/invoices/actual costs → forecasting/reporting/client updates.

Include collaboration between contractors, project managers, site teams, clients, architects, engineers, quantity surveyors, suppliers and subcontractors through explicit role-controlled access.

Acceptance evidence:
- End-to-end journeys with persisted records and traceability across modules.
- Correct project, organisation, user, quantity and financial relationships.
- Correct approval boundaries, audit events, stock/cost reconciliation and client visibility.

### 4. Organisations, onboarding and commercial operations
**Status: IN PROGRESS — role management, project access and external-client identity foundations exist; organisation profile editing, invitations/member lifecycle and subscription/entitlement foundations remain incomplete.**

Scope:
- Organisation registration and setup, organisation administrators and role assignment.
- Project creation and initial team membership.
- Invitations, user lifecycle and access removal.
- External client identity and project-scoped access, separate from internal organisation membership.
- Organisation settings, plan entitlements, usage boundaries and subscription foundations.
- Repeatable customer onboarding, support and account administration.

Current verified gaps:
- The live `organizations` table has a member SELECT policy but no direct INSERT/UPDATE policy; do not add a direct client-side update path.
- Settings currently includes role management, project access, security audit history and integration settings, but no organisation-profile editor or invitation/onboarding workflow.
- BuildFlow Main has no subscription, plan-catalogue or entitlement tables. Tier prices and allocations remain provisional.

Acceptance evidence:
- An organisation administrator can complete setup and assign the intended internal roles.
- Users can be invited, assigned, changed and removed without cross-tenant access.
- External clients can access only explicitly shared project information and do not become internal organisation members.
- Plan entitlements and usage limits are documented; prices and allocations remain provisional until validated.
- A repeatable manual onboarding and account-support process is documented for the supervised pilot.


### 5. Integrations, VEA and construction intelligence
**Status: VALIDATE — integration registry and VEA foundations exist; provider workflows and authenticated runtime acceptance remain open.**

Scope:
- Secure Supabase integrations, n8n workflows, notifications and external supplier/client integrations.
- A single authenticated, organisation-scoped, read-only VEA assistant for the current MVP; the three priority specialist capabilities (Projects, Finance and Operations) remain a future controlled step after the single-assistant runtime is accepted.
- Grounded project risk, cost variance, procurement, schedule/progress and financial/cash-flow insights.
- Validated forecasting for delay, cost overrun, material shortage, cash flow and anomalies.
- Accounting integration only after core operational flows are stable.

n8n boundary:
- n8n is deliberately deferred for the current execution wave. Do not spend time reconnecting, rebuilding or activating n8n workflows while the core BuildFlow journeys and provider integrations remain unaccepted.
- The BuildFlow application and Supabase remain the system of record, identity provider and permission authority.
- Reconsider orchestration only after the core workflows are stable and a specific automation use case justifies the added operational and licensing burden.
- Any future automation must use narrowly scoped authenticated BuildFlow endpoints, idempotency, retry/error handling and auditable execution. No Production credentials or customer-facing automation activation without separate approval.

Initial integration priorities:
1. Complete the existing Resend test/verification path and retain the verified-domain requirement for customer email.
2. Complete provider-specific WhatsApp, Google Drive/Calendar and Paynow SMS adapters only where the provider credentials and webhook configuration are available.
3. Keep Paynow payments disabled until sandbox payments, signed callbacks, idempotency, reconciliation and reversal tests pass.
4. Keep VEA read-only and validate authenticated Projects, Finance and Operations data coverage before reactivating specialist orchestration.

Acceptance evidence:
- Each workflow has an owner, trigger, input/output schema, least-privilege credential, idempotency strategy, retry/error path and audit trail.
- Demonstrate successful and failed executions in Development.
- VEA answers are grounded in current permitted data, disclose incomplete coverage, and cannot perform unauthorised writes or approvals.
- Forecasts are evaluated against historical/observed outcomes before being represented as predictive capability.

### 6. Digital construction, BIM and advanced field operations
**Status: IN PROGRESS — BIM viewer and coordination foundations are implemented in code; secure persistence and initial model-to-workflow links remain gated. Advanced field capabilities progress at bounded MVP depth.**

Scope:
- Mobile-first/offline site reporting and reliable synchronisation.
- Geotagged photos/evidence, digital inspections/sign-offs and progress measurement.
- Drone/site-image integration where feasible.
- GPS/telematics, equipment utilisation/downtime and predictive maintenance.
- Digital labour timesheets and productivity.
- Supplier performance, delivery/logistics tracking, material price intelligence, automated reorder and demand planning.

Acceptance evidence:
- Field-to-office data survives intermittent connectivity and sync conflicts are handled safely.
- Evidence metadata, actor, time and project relationships are auditable.
- Resource and material updates reconcile with operational records and permissions.

### 7. Comprehensive QA, release readiness and operational reliability
**Status: IN PROGRESS — CI and release documentation exist; UAT, resilience and commercial gates remain open.**

Scope:
- UAT for Primary Admin, Organisation Admin, Project Manager, Finance User, Site Manager and External Client.
- Tenant isolation, permission boundaries, audit, backup/restore and end-to-end regression tests.
- Responsive UX, accessibility, reports/PDFs, onboarding/help and activity history.
- Pricing/subscription lifecycle, support, legal/privacy, data governance and documentation.

Acceptance evidence:
- Signed UAT matrix with screenshots/log references and defects resolved or explicitly waived.
- Verified backup/restore exercise.
- No unresolved critical security, tenant-isolation, financial-integrity or data-loss defects.
- Server-enforced plan/feature entitlements and complete plan lifecycle before paid launch.
- User/admin guides, known-limitations register, support and incident procedures.

### 8. Controlled pilot, market validation and expansion
**Status: PREPARATION ONLY — no external pilot launch until checkpoints 1–7 pass.**

Scope:
- Controlled pilot with 3–5 construction companies.
- Validate real construction workflows and ConTech capabilities.
- Capture structured feedback, outcomes, defects and product usage.
- Refine onboarding, pricing and support before paid launch.

Acceptance evidence:
- Pilot scope, participating organisations, data boundaries and success measures documented.
- Real workflows validated with no unresolved critical security/data-integrity defects.
- Feedback and release-critical fixes completed.
- Explicit pilot exit decision and separate approval for commercial launch.

## Parallel workstream operating model

Workstreams may proceed concurrently within the existing BuildFlow repository, current main development/integration baseline and already-open workstream branches. Do not create a new Supabase project, Vercel project or development branch unless the user explicitly requests it. Use existing branches and pull-request dependency chains with clear ownership and agreed interfaces:

| Workstream | Primary checkpoint(s) | Current priority / dependency |
|---|---|---|
| A. Foundation, auth, tenant security and migrations | 1 | Critical path; migration reconciliation and endpoint proof first |
| B. Business module completeness | 2 | Continue module/control inventory and targeted fixes against existing schema |
| C. Construction workflow integration | 3 | Complete procurement, finance, variation and project/site browser journeys |
| D. BIM and connected information | 6 | IFC workspace/viewer and BCF prototype implemented in code; correct and validate schema, then complete real-model tests and BOQ/schedule/progress integration |
| E. Integrations, n8n, VEA and intelligence | 5 | Internal Development-only n8n design; VEA rate-limit retest |
| F. Field operations and connected resources | 6 | Mobile/offline, evidence, labour/equipment and supply-chain discovery |
| G. QA, release readiness and commercial preparation | 7 | UAT evidence, restore drill, security and entitlements |
| H. Pilot and market validation | 8 | Prepare pilot framework only; no pilot launch before gates pass |

### Coordination rules

- Continue within the existing BuildFlow project and established main development workflow. Reuse the existing BIM branch/PR chain for BIM changes; do not create another branch merely to separate BIM. Keep changes isolated by file/module and preserve the existing PR dependency chain.
- Shared database contracts, permissions, event names and API payloads must be documented before parallel implementations depend on them.
- Only Workstream A coordinates schema/migration changes until the migration ledger is reconciled. Other workstreams may prepare proposed migrations but must not apply them.
- Avoid simultaneous edits to the same files or tables. Integrate through reviewed pull requests and run regression tests after each merge.
- Later-checkpoint research and isolated implementation may proceed, but later work cannot weaken earlier security or acceptance requirements.
- Merge and release decisions remain explicit; no automatic merge, Production deploy or Production migration.

## Immediate execution queue

1. Keep working on the unified Preview branch; finish validation of the two committed workflow fixes and resolve only defects exposed by CI/Preview.
2. In parallel, complete the remaining module-level and cross-module automated checks that do not require authenticated user sessions.
3. Sequentially execute the role-based browser journeys: project/tasks/site diary; BOQ/request/PO/receipt/inventory/cost; finance/variation/reporting; external-client allowed/denied access.
4. Continue BIM fixture and interoperability work; keep database-backed upload/persistence gated on the authorised Development migration and authenticated RLS/storage acceptance.
5. Complete VEA Projects/Finance/Operations runtime acceptance while preserving read-only and authenticated RLS-scoped behaviour.
6. Prepare backup/restore, security decision, entitlements, support, onboarding and commercial evidence for Checkpoint 7.
7. Prepare pilot cohort and success-measure framework only; the pilot charter/playbook remains a separate workstream and launch remains gated by Checkpoints 1–7.
8. Do not merge Draft PRs, deploy Production, apply live migrations, enable client sharing or activate customer-facing integrations without the required explicit approval.

**Next status update must report all eight checkpoints, completed/verified evidence, blockers, active parallel workstreams, changed commit/Preview and Production safety status.**


## Delivery directive update — 14 December 2026

- The user has directed that BuildFlow and BIM remain within the existing BuildFlow project and main development workflow. Do not create a new Supabase project, Vercel project or BIM-specific development branch.
- Continue BIM on the existing `feature/buildflow-bim-viewer` branch and Draft PR #40, stacked on the existing BIM foundation PR #39. This branch already descends from the current `integration/first-market-mvp-workflows` baseline.
- The only Supabase backend is BuildFlow Main (`amqknbijdjpcapwkeyyh`). No BIM tables currently exist. The BIM schema proposal is being corrected and remains unapplied.
- Before applying a BIM migration to the sole backend, verify that Vercel Production is not configured to use the same database. Keep the existing database and project data protected.
- BIM is Checkpoint 6 under the adopted Product Doctrine. Implementation can proceed in parallel; acceptance and release gates remain sequential.


## Unified Preview execution update — 15 December 2026

- PR #42 is the active unified MVP Preview candidate; it contains the first-market MVP baseline and current BIM implementation in one branch.
- CI run #454 passed on the initial candidate commit. The two follow-on fixes specifically address stale/empty Communications state during asynchronous record hydration and stale document/financial responses when an external client switches between shared projects.
- The candidate branch is now two commits ahead of the initial PR #42 commit and zero commits behind it. Fresh CI and the corresponding Vercel Preview are pending.
- No production merge, deployment, migration, storage-policy change, client-sharing enablement or live integration activation has occurred.
- Next work proceeds in parallel across independent automated test and documentation tasks, then sequentially through authenticated project, procurement, site, finance, client and VEA acceptance.


## Delivery strategy alignment — 15 December 2026

- Checkpoint 1 is treated as the completed existing baseline; do not reopen it for repetitive audits. Only verified defects or release-blocking workflow impacts justify re-entry.
- n8n is deferred. Do not reconnect or implement n8n workflows during the current execution wave.
- Checkpoint 6 advanced capabilities remain discovery/later work. Essential mobile usability and interrupted-upload checks remain within Checkpoint 7 release acceptance.
- VEA remains single-assistant, authenticated and read-only. Projects, Finance and Operations are the priority specialist domains for later validation; specialist orchestration remains paused until the current runtime is accepted.
- The active unified candidate is Draft PR #42 / `integration/unified-market-mvp-preview`. No merge, Production deployment or unapproved migration is authorised.
