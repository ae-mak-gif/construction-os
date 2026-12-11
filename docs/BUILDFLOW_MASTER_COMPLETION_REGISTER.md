# BuildFlow Master Completion Register

**Version:** 1.0  
**Baseline date:** 9 December 2026  
**Working checkpoint:** 7 of 8 — MVP integration and release readiness  
**Next milestone:** controlled construction pilot acceptance (Checkpoint 8)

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

## Checkpoint register

| Checkpoint | Scope | Status | Remaining work / exit evidence |
|---|---|---|---|
| 1 | Application foundation, security and environments | **DONE*** | Treat as complete. Reopen only for a verified defect or release-blocking impact. |
| 2 | Organisation, users, projects and access | **VALIDATE** | Complete one authenticated role-based pass for organisation admin, PM, finance, site manager and external client. Verify organisation and project boundaries; do not re-test already user-confirmed login unless it fails. |
| 3 | Construction operations | **VALIDATE** | Browser-accept project/client/team, programme, task, progress, Site Diary, staff, equipment, workshop, inventory, risk, quality and safety workflows. Record only blockers and material gaps. |
| 4 | BOQ, procurement, finance and commercial controls | **VALIDATE** | Complete safe test journeys: BOQ → purchase request → approval/PO → partial and final goods receipt; invoice → pending payment → confirmation; variation submission → approval/rejection. Verify balances, stock, contract amount and reports reconcile. No real transactions. |
| 5 | VEA and management intelligence | **VALIDATE** | Authenticated live Projects, Finance and Operations tests; verify answers against visible records, conversation persistence, run/audit evidence and read-only boundaries. Keep the three-specialist scope; do not restore six agents. |
| 6 | External integrations and connected workflows | **FINISH** | Architecture and secure connection foundations exist. Complete provider account setup, controlled connection tests and the remaining adapters/webhooks. User plans to handle provider account connections tomorrow. |
| 7 | MVP integration and release readiness | **FINISH** | Finish integrated authenticated UAT; external-client access tests; backup/restore evidence; leaked-password-protection decision; dependency-ordered PR review; separate release-owner approval; one controlled Production release and post-release verification. |
| 8 | Controlled construction pilot | **FINISH** | Recruit/select 2–3 suitable contractors; name sponsor and operational contacts; prepare one low-risk project per organisation; role onboarding; support/issue log; baseline and success measures; obtain pilot-owner go/no-go. No invitations or live sharing before Checkpoint 7 gates pass. |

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
| A09 | Backup and restore/recovery drill | FINISH | Complete through the authorised Supabase backup/restore process; record restore evidence, not just backup existence. |
| A10 | Leaked-password-protection warning | FINISH | Administrator decision and evidence before broader external access. Do not change auth settings without the necessary approval. |
| A11 | PR dependency and release sequence | FINISH | Review PR #35 integration candidate and PR #36 stacked client portal; verify latest CI/Preview and UAT; obtain release approval before merge/deploy. |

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
| E04 | Advanced BIM/model coordination | LATER | Post-MVP capability. |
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


## Working review update — 11 December 2026

**Roadmap position:** Checkpoint 7 of 8 remains the active release-readiness checkpoint; Checkpoint 8 preparation continues in parallel.

### Freshly verified this review
- BuildFlow Main (amqknbijdjpcapwkeyyh) reports ACTIVE_HEALTHY.
- GitHub Actions BuildFlow CI run #327 completed successfully for commit b70ad4dba8cdf335ba7d630103c9c21118e68713.
- Vercel Preview deployment dpl_Yc3HV5n8NeMNX4JqytEeV1KEtxPM for that commit is READY: https://construction-es3tllrp4-aemakazhe-9121s-projects.vercel.app.
- PR #35 and PR #36 remain open and Draft; neither is merged. PR #36 remains stacked on PR #35.

### Status unchanged; not freshly acceptance-tested
- Checkpoints 2–5 remain VALIDATE; no new authenticated UAT evidence was available in this review.
- Checkpoint 6 remains FINISH; no verified provider connection or end-to-end integration result was available.
- Checkpoint 7 remains FINISH; backup/restore evidence, client-boundary acceptance, VEA smoke test and the leaked-password-protection release decision remain outstanding.
- Checkpoint 8 remains FINISH; recruitment and onboarding preparation exists, but no approved pilot cohort or launch sign-off is recorded.
- Both client document and financial sharing switches remain OFF under the last user-confirmed state. Reconfirm before any future change; do not enable before authenticated allowed/denied tests pass.

### Today's execution order
1. Complete provider account setup and controlled connection tests when the user has configured provider credentials.
2. Run focused authenticated role and core workflow acceptance; record only actual failures and material blockers.
3. Test client document/financial access boundaries with sharing initially OFF.
4. Run the three scoped VEA smoke tests and complete backup/restore evidence.
5. Resolve the password-protection warning decision and review the PR dependency stack.
6. Obtain separate explicit approval before any PR merge or Production deployment.

### Guardrails reaffirmed
No foundation re-audit without a verified issue; no historical seed replay or real financial UAT transactions; n8n remains deferred; Paynow payments remain gated; no PR merge or Production deployment without explicit approval. CI and Preview readiness do not constitute authenticated workflow acceptance.


## Independent execution update — 11 December 2026

### Read-only checks completed
- Re-read this register from `feature/client-portal-approved-sharing`; checkpoint position and delivery guardrails remain unchanged.
- Supabase project inventory confirms BuildFlow Main (`amqknbijdjpcapwkeyyh`, eu-west-2) is the sole active BuildFlow database and reports `ACTIVE_HEALTHY`. Other listed projects belong to InsurAssist and Tishande; no BuildFlow replacement project was created.
- Supabase project issue checks completed for security, performance and health. The existing leaked-password-protection warning remains. Two informational findings concern RLS-enabled tables in the non-exposed `private` schema with no policies. Performance findings include 35 unindexed foreign keys and unused-index notices. No remediation was applied: do not add/drop indexes or alter private-schema policies without workload/access evidence.
- Vercel project inventory confirms the existing `construction-os` project. Latest Preview for register commit `4021c74a9b7132a834c51cc5c21bc8d0535e6b28` is READY at https://construction-qmdnyl943-aemakazhe-9121s-projects.vercel.app. This is a documentation-branch Preview, not Production and not authenticated UAT.
- A GitHub Actions lookup for the latest documentation commit using the push event returned no runs. This does not establish that PR-event checks are absent; the exact latest PR check state remains to be confirmed.
- PR #35 remains open and Draft; PR #36 remains open and Draft, stacked on #35. Neither is merged.

### Work deliberately not performed
- No provider credentials were entered and no external provider account was connected.
- No authenticated browser workflow was executed; this requires the user's signed-in session and role accounts.
- No database query that writes data, migration, security setting change, backup/restore operation, PR merge, Production deployment, or client-sharing toggle was performed.
- n8n remains deferred. Client document and financial sharing remain OFF under the last confirmed state.

### Next execution split
- Assistant can continue read-only repository/CI/deployment/database diagnostics and prepare evidence-based UAT scripts without credentials.
- User-only: provider account authorization and secrets, authenticated browser UAT with the relevant role accounts, VEA UI acceptance in the signed-in session, and any explicit security/release decisions.
- Reconcile the exact PR check state and capture a supported backup/restore evidence path before treating those gates as complete.


### Additional read-only database evidence — 11 December 2026
- `public.organization_integrations` currently contains zero rows. This confirms no organisation-level provider connection has been recorded in BuildFlow Main; provider setup remains a user-input dependency.
- `public.client_project_shares` contains one active share record; its `can_view_documents` and `can_view_financials` flags are both `false`. Sharing remains OFF. No permission was changed.
- `public.vea_agent_runs` contains no recorded run later than 1 December 2026. The recorded history includes failed specialist/orchestrator runs on 1 December; the latest recorded completed Executive Orchestrator run is also 1 December. Therefore a fresh authenticated VEA acceptance run is still required. This read did not invoke VEA or create a run.
- No live records were created or modified; these were SELECT-only checks.


### VEA implementation inspection — 11 December 2026
- Supabase Main Edge Function inventory confirms `vea-chat` ACTIVE at version 22 with JWT verification enabled; `vea-context` ACTIVE at version 4; `integration-manager` ACTIVE at version 2; `google-oauth` ACTIVE at version 2; `send-communication` ACTIVE at version 1.
- Reviewed deployed `vea-chat` implementation: requires a valid user Bearer session, verifies the caller through Supabase Auth, obtains organisation context through `vea-context`, reads business context with the caller JWT/RLS, uses Groq model `openai/gpt-oss-20b`, and explicitly runs in single-assistant read-only mode with specialist orchestration paused. It writes VEA conversation/message/run/audit records, but is designed not to write construction business records.
- The VEA execution history remains stale: no run recorded after 1 December 2026. This is not proof version 22 fails; it means fresh acceptance is outstanding.
- The unified logs query for the last 24 hours exposed only pgbouncer and postgres sources, not function edge logs, so no recent VEA runtime success/failure could be established from that log source.
- No supported Edge Function invocation tool is available in the connected Supabase actions. A fresh VEA run requires the user's authenticated BuildFlow session; do not invoke with service-role credentials or bypass JWT/RLS.
