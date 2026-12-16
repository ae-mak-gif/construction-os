# BuildFlow Master Completion Register

**Version:** 1.0  
**Baseline date:** 15 December 2026  
**Active parallel workstreams:** Checkpoint 6 — BIM; Checkpoint 2/3/7 — integrated workflow completion and release acceptance  
**Overall release workstream:** Checkpoint 7 — QA, product polish and commercial readiness  
**Next milestone:** complete the connected MVP candidate and its sequential acceptance gates before controlled pilot (Checkpoint 8)

This is the working control register for BuildFlow delivery. Update statuses only from implementation evidence, user-confirmed workflow results, or recorded acceptance. Do not reopen completed work merely to repeat checks.

## Status definitions

- **DONE** — implemented and sufficiently verified for the stated scope.
- **FINISH** — a known implementation or delivery task remains.
- **VALIDATE** — implementation exists, but the required acceptance evidence is missing.
- **LATER** — deliberately deferred beyond the first supervised pilot.

A status of VALIDATE is not the same as missing implementation. A successful CI run or HTTP 200 response is not authenticated workflow acceptance.

## Delivery guardrails

1. BuildFlow Main (Supabase project `amqknbijdjpcapwkeyyh`) remains the single authoritative multi-tenant database. Do not create one database per customer for the MVP.
2. Do not replay old Development seed datasets into Main. Use only designated, clearly labelled safe UAT records.
3. Do not create real purchase orders, invoices, payments, variations or supplier commitments for testing.
4. Keep external-client document and financial sharing OFF until authenticated allowed/denied access tests pass.
5. Do not merge PRs #35 or #36, deploy to Production, or apply unrelated live migrations without the required separate approval.
6. PR #36 is stacked on PR #35. Do not merge #36 independently.
7. n8n remains deferred. Make/Activepieces are optional later orchestration, not the system of record.
8. Do not rename repositories, Vercel projects, databases, code identifiers or domains.
9. Do not repeat completed foundation work unless a verified workflow impact or absolute release need is found.
10. Provider credentials must be entered by the user directly into the relevant provider/BuildFlow settings, never pasted into chat or source control.

## Live coordination records

- Current execution snapshot: docs/BUILDFLOW_CURRENT_EXECUTION_RECORD_20261214.md
- Cross-workflow integration register: docs/BUILDFLOW_CROSS_WORKFLOW_INTEGRATION_REGISTER.md
- BIM integration and acceptance: docs/bim/BIM_INTEGRATION_REGISTER.md and docs/bim/BIM_ACCEPTANCE_TESTS.md
- Canonical sequence: docs/BUILDFLOW_EIGHT_CHECKPOINT_ROADMAP.md

These records coordinate the active parallel workstreams. The eight-checkpoint roadmap remains the governing acceptance sequence.

## Checkpoint register

| Checkpoint | Scope | Status | Remaining work / exit evidence |
|---|---|---|---|
| 1 | Application foundation, security and environments | **DONE*** | Treat as complete. Reopen only for a verified defect or release-blocking impact. Preserve the current Dev/Preview/Production isolation and migration controls. |
| 2 | Core construction modules and operational capabilities | **VALIDATE** | Complete the focused authenticated role-based module pass. Retest only verified blockers and material cross-module effects; preserve previously confirmed work. |
| 3 | Integrated construction workflows and project control | **VALIDATE** | Complete CRM → project → BOQ/budget → programme → procurement/receiving → inventory/resources → site execution → finance/variations → reports/client updates. No real transactions for testing. |
| 4 | Organisations, onboarding and commercial operations | **IN PROGRESS** | Role management, project access and separate external-client identity foundations exist. Organisation profile editing, invitations/member lifecycle and subscription/entitlement foundations remain incomplete. Live organisations table has member SELECT only; do not add direct client updates. No plan/subscription/entitlement tables exist. Prices and quotas remain provisional. |
| 5 | Integrations, VEA and construction intelligence | **VALIDATE** | Complete authenticated Projects, Finance and Operations VEA tests; finish provider adapters and integration workflows. Keep VEA read-only and retain the three-specialist scope. |
| 6 | Digital construction, BIM and advanced field operations | **IN PROGRESS** | BIM workspace, IFC viewer/revision prototype, BCF coordination and bounded quantity preview are in code. Complete secure Development migration, real IFC/BCF tests, trusted extraction persistence, human-reviewed BOQ mapping, schedule/progress links and cost/procurement connections. Build useful initial field capabilities without allowing advanced depth to block MVP. |
| 7 | Comprehensive QA, release readiness and operational reliability | **FINISH** | Finish integrated authenticated UAT, tenant/client boundaries, backup/restore, security decision, dependency-ordered PR review, pricing/entitlements, support and release gates. |
| 8 | Controlled pilot, market validation and expansion | **FINISH** | Prepare 2–3 pilot contractors/companies, one suitable project each, role onboarding, support, baseline measures and go/no-go. No pilot launch before earlier gates pass. |

*Checkpoint 1 is treated as completed under the existing delivery decisions. This is not a fresh certification.

## Detailed outstanding work register

### A. Critical MVP acceptance

| ID | Work item | Status | Dependency / acceptance evidence |
|---|---|---|---|
| A01 | Authenticated organisation/project/team and role-boundary UAT | VALIDATE | Controlled user accounts; record role, expected result, actual result and evidence. |
| A02 | Programme, task, progress and Site Diary UAT | VALIDATE | Project Manager and Site Manager accounts; records appear against correct project. |
| A03 | BOQ/procurement/receipt UAT | VALIDATE | Procurement-authorised account and safe test item; verify partial/final receipt, stock and PO state. |
| A04 | Finance invoice/payment UAT | VALIDATE | Finance-authorised account and test-only records; verify invoice status, balance and summary totals. |
| A05 | Variation UAT | VALIDATE | Authorised approver; approved amount changes contract position exactly; rejection does not. |
| A06 | Management registers/reports/exports | VALIDATE | Reconcile report values to underlying records; confirm role restrictions. |
| A07 | External client project/document/finance boundary | VALIDATE | Controlled external account; verify allowed and denied cases with both share switches initially OFF. Do not enable either switch until acceptance. |
| A08 | VEA live runtime acceptance | VALIDATE | Projects, Finance and Operations; grounded outputs, persistence, audit and read-only proof. |
| A09 | Backup and restore/recovery drill | RUNBOOK READY / EXECUTION REQUIRED | Free-plan runbook prepared at `docs/operations/BUILDFLOW_BACKUP_RESTORE_RUNBOOK.md`. Manual database export, separate Storage/Auth/configuration recovery and local restore rehearsal remain outstanding; do not claim backup readiness until evidence exists. |
| A10 | Leaked-password-protection warning | FINISH | Administrator decision and evidence before broader external access. Do not change auth settings without the necessary approval. |
| A11 | PR dependency and release sequence | VALIDATE | Mainline-based PR #43 is the current Draft candidate; CI #493 passed and its latest Preview is READY. PR #42 remains untouched and unmerged. Migration source reconciliation, authenticated acceptance and release gates remain open. Do not merge or deploy Production without explicit release approval. |



### Checkpoint 6 — Digital construction, BIM and advanced field operations

| ID | Work item | Status | Dependency / acceptance evidence |
|---|---|---|---|
| BIM01 | BIM workspace, project model register and revision metadata | IMPLEMENTED IN CODE / VALIDATE | Draft PR #39/#40; Preview build passed; database installation and authenticated role tests pending. |
| BIM02 | IFC source upload and immutable revision history | IMPLEMENTED IN CODE / VALIDATE | IFC-only, 50 MB first increment; source upload, private bucket and revision integrity must pass after migration. |
| BIM03 | Embedded That Open Engine viewer and Fragments conversion | IMPLEMENTED IN CODE / VALIDATE | Preview build passed; real IFC2x3/IFC4/IFC4.3 rendering, memory and performance tests pending. |
| BIM04 | Component selection, GlobalId and property inspection | IMPLEMENTED IN CODE / VALIDATE | Verify against real models and supported IFC property sets. |
| BIM05 | Model-linked issues, comments and BCF 2.1/3.0 exchange | IMPLEMENTED IN CODE / VALIDATE | Real BCF round-trip tests, GUID deduplication and viewpoint validation pending. |
| BIM06 | Trusted component and quantity extraction | FINISH | Extract quantities with units, measurement basis, model revision and element provenance. |
| BIM07 | Human-reviewed BIM-to-BOQ mapping | FINISH | Suggestions must not alter approved BOQ values until an authorised human approves; reuse existing `boq_items`. |
| BIM08 | Model-to-schedule and model-linked site progress | FINISH | Link elements to existing `schedule_activities`; record dated planned/actual progress and evidence without creating duplicate programme/site ledgers. |
| BIM09 | Cost and procurement impact connections | FINISH | Reuse existing budgets, project costs, purchase requests, purchase orders and inventory; no automatic financial or procurement commitments. |
| BIM10 | VEA read-only BIM intelligence | LATER / DEPENDENT | Begin after trusted extraction and connected workflow evidence; every figure must cite its model revision and source record. |

### B. Integrations — scheduled for user-assisted setup

| ID | Work item | Status | Acceptance evidence |
|---|---|---|---|
| B01 | Resend email | FINISH | Organisation-owned sender/domain verified; controlled send, delivery/failure and audit confirmed. |
| B02 | WhatsApp Business | FINISH | Official Cloud API send adapter, approved templates, opt-in/opt-out, webhook verification, delivery callbacks, deduplication and bounded retries. |
| B03 | Google Drive | FINISH | Organisation OAuth connection, permission-aware file routing and access test. |
| B04 | Google Calendar | FINISH | Selected milestone/meeting sync, permission checks and conflict handling. |
| B05 | Paynow TXT/SMS | FINISH | Controlled send, delivery/failure outcome and fallback behaviour. |
| B06 | Paynow payments | LATER / gated | Keep disabled until sandbox payments, signed callbacks, idempotency, reconciliation and reversal tests pass. |
| B07 | Automation platform | LATER | n8n deferred; compare Make and Activepieces only after core workflows and native integrations pass acceptance. |

### C. Checkpoint 8 pilot readiness

| ID | Work item | Status | Acceptance evidence |
|---|---|---|---|
| C01 | Pilot cohort selection | FINISH | 2–3 contractors/companies; each has a real project suitable for supervised testing and a named sponsor. |
| C02 | Pilot project readiness | FINISH | One low-risk project per organisation; PM, site lead, finance contact and client contact identified; data boundary agreed. |
| C03 | Role onboarding | FINISH | Short guides for Organisation Admin, Project Manager, Finance User, Site Manager and External Client. |
| C04 | Support and issue handling | FINISH | Named support route, severity definitions, response expectations, issue log and weekly review. |
| C05 | Success measures | FINISH | Baseline and target for status-update time, diary completeness/timeliness, BOQ-to-procurement traceability, approval turnaround, invoice/payment visibility, client update response and VEA usefulness. |
| C06 | Pilot charter and go/no-go | FINISH | Scope, duration, exclusions, data handling, responsibilities, success measures and pilot-owner sign-off. |

### D. Commercial and operational readiness

| ID | Work item | Status | Boundary |
|---|---|---|---|
| D01 | Manual organisation onboarding and user lifecycle | VALIDATE | Sufficient for supervised pilot; verify repeatable admin process. |
| D02 | Subscription plans and entitlement enforcement | FINISH | Not complete until plan state, limits, upgrades/downgrades and feature enforcement are proven. Do not market as enforced yet. |
| D03 | Usage visibility and service monitoring | VALIDATE | Define practical monitoring for users/projects/storage, errors and failed jobs; do not build an oversized analytics system for MVP. |
| D04 | Customer data export and exit process | FINISH | Controlled data export and customer offboarding/deletion process. |
| D05 | Privacy, terms and customer-facing policies | FINISH | Requires business/legal owner review and approval before broad commercial launch. |
| D06 | Customer support and feedback loop | FINISH | Pilot support route and weekly issue review. |

### E. Usability and future capability

| ID | Work item | Status | Boundary |
|---|---|---|---|
| E01 | Mobile usability of critical site workflows | VALIDATE | Validate on a real phone; fix only material task-blocking problems. |
| E02 | Low-connectivity and interrupted-upload behaviour | VALIDATE | Assess draft preservation, retry and recovery; prioritise only failures affecting core site work. |
| E03 | Essential notifications/reminders | VALIDATE | Verify critical approvals, overdue tasks and exceptions; defer broad notification catalogue. |
| E04 | Advanced BIM beyond the first marketable release | LATER | Automated clash detection at scale, full 4D simulation, advanced IDS rule libraries, point clouds and digital-twin capabilities remain post-MVP. The initial IFC viewer, model register, BCF coordination and first model-to-BOQ/progress links are now Checkpoint 6 MVP work. |
| E05 | Predictive AI/risk forecasting | LATER | Post-MVP, after reliable data and baseline reporting. |
| E06 | Advanced supply-chain intelligence | LATER | Post-MVP. |
| E07 | Advanced portfolio/resource forecasting | LATER | Post-MVP. |
| E08 | Full payroll/advanced inventory accounting | LATER | Do not block first supervised pilot unless a selected pilot has a verified critical requirement. |

## Pilot organisation selection criteria

Prioritise construction companies that:
- Have an active, manageable project with a cooperative project manager and site lead.
- Have an owner/director or senior sponsor willing to participate in weekly reviews.
- Can provide a finance contact to test invoice/payment visibility using controlled records.
- Are willing to use BuildFlow for agreed workflows rather than merely inspect a demo.
- Can nominate an external client contact if client-portal testing is included.
- Accept a supervised pilot, clear data boundaries and structured feedback.
- Have enough digital access to participate, while still representing realistic Zimbabwe site conditions.

Avoid projects with urgent safety/legal disputes, highly sensitive financial records, unstable ownership, or expectations that BuildFlow will immediately replace all existing systems.

## Release gates — all required before external pilot launch

1. Critical authenticated workflow UAT passed or explicitly waived with documented rationale.
2. No unresolved critical tenant-isolation, access-control, financial-integrity or data-loss defect.
3. External-client document and finance boundaries proven with allowed and denied cases.
4. VEA passed its scoped smoke tests or is explicitly excluded from pilot scope.
5. Backup and restore/recovery procedure demonstrated and recorded.
6. Leaked-password-protection warning resolved or formally accepted by the responsible owner.
7. Support route, onboarding material and pilot scope approved.
8. PR merge and Production deployment separately authorised and completed with post-release verification.

## Working update protocol

At the start and end of each working day, and whenever the user asks for a progress update:
- State the current checkpoint and overall release position.
- Report only status changes supported by evidence.
- List completed work since the previous update.
- Identify the next executable tasks and blockers requiring user input.
- Preserve completed items; do not reopen them without a verified reason.
- Keep tomorrow's provider account setup separate from work that can be completed without credentials.

## Security hardening update — 11 December 2026

- Focused read-only security review recorded in `docs/BUILDFLOW_SECURITY_REVIEW_20261211.md`.
- Confirmed all 57 exposed `public` application tables have RLS enabled; all four inspected `private` tables have RLS enabled and no direct `anon` or `authenticated` table privileges. No inspected RLS policy was assigned to `anon` or `public`.
- Confirmed project-scope guard policies are RESTRICTIVE and combine with role-specific permissions; the initial concern about a permissive-policy bypass was disproved by the actual catalog metadata. No RBAC bypass is recorded from that check.
- Identified that the privileged `send-communication` Edge Function did not independently enforce the existing `communications.create` permission, and its hourly limit applied only to newly composed emails. Narrow code corrections are proposed in Draft PR #38.
- Added HTML escaping to dynamic text in the Google OAuth completion page in the same Draft PR #38.
- Added a safe domain-free Resend test path using Resend's reserved test sender/recipient; it records a passed API test but deliberately leaves the integration in `pending_setup`, so customer email sending remains disabled until an owned domain is verified.
- Updated the integration settings UI to explain the Resend test sender and distinguish `Test passed · domain required` from an untested pending connection.
- Existing `vea-chat` specialist-orchestration code reports 33 strict Deno type diagnostics; specialist orchestration remains paused, and this is recorded as follow-up work before specialists are re-enabled.
- PR #38 is stacked on PR #37 and remains unmerged. A Deno typecheck step for the tracked Supabase Edge Functions has been added to CI; CI run #348 passed on commit `b90a3a64`; the three changed Edge Functions passed Deno typecheck, and web lint, TypeScript, production build and dependency-security audits passed. Vercel Preview for that commit is READY at `https://construction-kkvi815uo-aemakazhe-9121s-projects.vercel.app`. This is a Preview only; the Supabase Edge Functions are not deployed to BuildFlow Main.
- Built-in leaked-password protection remains disabled and is plan-gated to Supabase Pro and above; BuildFlow Main is currently Free. Before pilot, choose between approving the upgrade or documenting compensating password/Auth controls on Free, then rerun the Auth security advisor.
- No Edge Function was deployed to BuildFlow Main; no database policies, migrations, Auth settings, client share flags or Production settings were changed.
- Keep client document and financial sharing OFF. Authenticated positive/negative role tests, external-client boundary tests, VEA runtime acceptance and backup/restore evidence remain release gates.


## Build validation and next BIM design package — 14 December 2026

- Latest PR #40 merge-candidate CI run #410 passed both jobs: dependency-security and application validation (changed Edge Function Deno checks, ESLint, app TypeScript and production Vite build).
- The production-only npm audit reports zero vulnerabilities. The full dependency-tree audit reports one low-severity `minimatch` advisory; the CI moderate-and-above gate passes. Keep this low-severity development-tree advisory visible and revisit only with a reviewed lockfile-safe update; do not apply an unreviewed blanket `npm audit fix`.
- Latest Vercel Preview for `eda86cd` is READY. Lint, typecheck and production build completed. Remaining non-blocking notices are the large on-demand viewer chunk, npm `cache-dir` configuration notice and upstream Node `punycode` deprecation.
- Corrected the IFC GlobalId fallback in the quantity preview and added the trusted extraction/BOQ mapping implementation contract at `docs/bim/BIM_TRUSTED_EXTRACTION_AND_BOQ_MAPPING.md`.
- New acceptance cases BIM-C12–BIM-C18 cover rejection of browser-forged trusted data, provenance manifests, idempotency, cross-scope rejection, unit safety, no commercial side effects and revision re-review.
- The 33 previously recorded strict Deno diagnostics in the paused VEA specialist-orchestration path remain separate from the current BuildFlow CI pass; do not re-enable specialist agents until that workstream is repaired and tested.
- Next implementation sequence: trusted worker/schema contract after migration safety gates; then persisted extraction, human-reviewed BOQ mapping, schedule/progress links, cost/procurement visibility and read-only VEA insights. No live migration or Production change is authorised by this update.


## VEA validation hardening — 14 December 2026

- Removed unreachable, paused specialist orchestration code from the active `vea-chat` Edge Function. The supported runtime remains a single authenticated, read-only executive assistant; Project, Finance and Operations specialist agents remain paused until separately reimplemented and accepted.
- Corrected the stale executive-context reference found by strict Deno validation.
- Added `vea-chat/index.ts` to the existing CI Deno check command so the previously unvalidated Edge Function is now typechecked on every PR validation.
- GitHub Actions CI run #416 passed all jobs: Deno checks (including VEA), ESLint, app TypeScript, Vite production build, production dependency audit and full-tree moderate-and-above audit.
- Run #415 correctly caught the stale reference and failed before lint/build; the follow-up correction passed in run #416.
- Vercel rate-limited the branch deployment request. The last successful frontend Preview remains READY on `96f264c`; the Edge Function-only changes are not part of that frontend deployment and were not deployed to Supabase.
- Authenticated live VEA acceptance remains outstanding. No database migration, Supabase function deployment, PR merge or Production deployment was performed.


## Unified MVP Preview execution update — 15 December 2026

- The active candidate is Draft PR #42, branch `integration/unified-market-mvp-preview`. It carries the existing first-market MVP baseline and current BIM viewer implementation.
- Candidate CI run #454 passed the production dependency audit, full moderate-and-above audit, BIM-to-BOQ safety tests, BIM-to-schedule safety tests, changed Edge Function typecheck, ESLint, TypeScript and production build.
- Two focused fixes were committed after the initial candidate: Communications now hydrates its live message list when asynchronous records change; Client Portal document and financial requests now discard stale responses after project selection changes and clear data while a new project is loading.
- Follow-on commits: `9afcd7ab938f5f5030b04850aa6e7abd8acac3dd` and `4bea6021761f9f3633e56bc0d914406108cefcf5`. CI run #459 passed all validation and dependency-security jobs. Vercel Preview for current head `db45432862c752125018284b144c8411b565481f` is READY at https://construction-rb0wfbe6i-aemakazhe-9121s-projects.vercel.app.
- Client portal code and integration permission hardening are present in the candidate source. Both external sharing switches remain OFF; email remains gated on verified organisation-owned sender setup. No customer-facing integration was activated.
- No merge, Production deployment, migration, storage-policy change or BIM persistence activation was performed.
- The next acceptance work remains: authenticated internal-role and external-client UAT; full procurement/stock/cost and site diary/progress journeys; finance/variation/report reconciliation; VEA runtime tests; real IFC/BCF fixtures; backup/restore; and release-gate evidence.
