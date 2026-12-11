# BuildFlow Current Execution Record — 9 December 2026

**Purpose:** Current operational snapshot for the first market-ready MVP. This record supersedes older status statements where deployment URLs, runtime versions or environment assumptions differ.

## Source of truth and release boundary

- Application repository: `ae-mak-gif/construction-os`.
- Vercel application: `construction-os`; Production is not being changed.
- Authoritative Supabase database: **BuildFlow Main**, project ref `amqknbijdjpcapwkeyyh`, region `eu-west-2`, status `ACTIVE_HEALTHY`.
- One shared multi-tenant database remains the MVP architecture. Do not provision one database per customer.
- Roadmap position: **Checkpoint 7 of 8 — MVP integration/release readiness**. Checkpoint 8 is controlled pilot acceptance.
- n8n remains deferred. Make/Activepieces are optional future orchestration layers, never the system of record.
- The two reviewed additive client-portal migrations below have been applied under the user's approval. No Production application deployment or PR merge has been performed. Further live schema changes, destructive changes and Production releases require their own scope and verification.

## Client portal: approved documents and financial summaries

- Feature branch: `feature/client-portal-approved-sharing`.
- PR: [#36 — Add approved client document and financial sharing](https://github.com/ae-mak-gif/construction-os/pull/36).
- Application-code validation: GitHub Actions run #316 completed successfully for commit `ed84da874f973e21eb3a0e374a3a3bb425b53e65`.
- Vercel deployment `dpl_HNTY2JkrJisiaQWuSDzEL5DEu8rS` is **READY**:
  https://construction-5ljptvx3k-aemakazhe-9121s-projects.vercel.app
- The user confirmed Client Portal Sharing controls are visible in Document Register and both **Share documents** and **Share financial information** are OFF.
- Read-only database verification confirms display name **BuildFlow Pilot Project** maps to project code **BF-PILOT-001**. Its active client share has `can_view_documents=false` and `can_view_financials=false`.
- Applied Main migration `20261209122412_client_portal_documents_financials`: approved-document retrieval, invoice/payment summary whitelist, contract-value suppression and Storage access policy.
- Applied Main migration `20261209122504_harden_client_portal_rpc_execution`: moved privileged functions to non-exposed `private` schema and made public PostgREST RPCs invoker wrappers.
- The matching migration files are recorded in the feature branch using the exact applied versions.
- Verification confirms anonymous users cannot execute the public document/financial RPCs; authenticated users can execute the intended wrappers. Security advisor no longer reports public security-definer RPC warnings.
- Do not enable either share flag until the authenticated external-client document and finance workflows have passed acceptance.
- PR #36 remains Draft and unmerged. It is stacked on PR #35; do not merge it independently.

## Main database checks

- BuildFlow Main is active and healthy.
- Required project/document/client-share/invoice/payment tables exist.
- Both client-sharing migration versions are present in Main's applied migration history.
- Supabase security advisor currently reports the existing **Leaked Password Protection Disabled** warning and informational private-schema RLS-without-policies findings for Vault/OAuth state tables. No new public security-definer RPC warnings remain.
- Do not replay historical seed data or Development datasets against Main.
- The designated pilot project is the only project for safe, clearly labelled UAT records. Do not create real purchase orders, invoices, payments or variations for testing.

## Core workflow integration candidate

PR #35 is the integration candidate, based on the BOQ/procurement foundation. It assembles the CRM, project delivery, programme, Site Diary, BOQ, procurement, inventory, finance permissions, management registers/reports, client portal project isolation and VEA portfolio interface workstreams.

The dependency chain remains:
`#1 → #3 → #4 → #5 → #8 → #15 → #19 → #35 → #36`.

PR #35 and PR #36 remain Draft/unmerged. Browser acceptance is still required for the connected workflows. Existing rollback-only backend tests are not browser acceptance evidence.

## VEA runtime

- BuildFlow Main currently reports `vea-chat` version **22**, ACTIVE, with JWT verification enabled.
- Current runtime is deliberately limited to three priority specialists: **Projects, Finance and Operations**.
- VEA remains read-only; human approval is required for any action outside its current read-only capability.
- The runtime source uses Groq model `openai/gpt-oss-20b` and reads `GROQ_API_KEY` from server-side Edge Function secrets. Never put provider keys in source control, browser code or chat.
- A fresh authenticated live smoke test is still required for one Projects, one Finance and one Operations question, including persistence, audit records, grounded responses and explicit read-only behaviour.
- Do not revert to the older six-agent design or mark VEA accepted without this smoke test.

## External integrations

The `organization_integrations` registry currently has **no connected provider rows** for the pilot organisation.

Existing backend foundations include:
- `integration-manager` Edge Function (ACTIVE).
- `google-oauth` Edge Function (ACTIVE).
- `send-communication` Edge Function (ACTIVE; Resend email path).
- Secure organisation integration registry and Vault-backed secret storage.

Provider work still required:
1. Resend: connect organisation account, verify sender domain, and test a controlled email.
2. WhatsApp Business Platform: complete Cloud API outbound template sending, consent/opt-out, webhook verification, delivery status and retries before claiming messaging is active.
3. Google Drive/Calendar: connect an organisation-owned Google account and test permission-aware file routing and selected event sync.
4. Paynow TXT/SMS: connect credentials and test controlled delivery/failure handling.
5. Paynow payments: keep disabled until sandbox, signed callbacks, idempotency, reconciliation and reversal tests pass.

Never ask users to paste provider secrets into ChatGPT. Credentials belong in the BuildFlow integration settings and Supabase Vault.

## Checkpoint 8 preparation that can run in parallel

- Identify a small pilot cohort and obtain a named sponsor, project manager, site lead and finance contact for each participating contractor.
- Select one low-risk live project per pilot organisation, with a clear client contact and a defined boundary on what data can be shared.
- Prepare manual organisation/project/member setup and role assignment using least privilege.
- Prepare onboarding, role-specific quick-starts, support/escalation route and a weekly pilot review cadence.
- Define baseline and success measures: time to produce a project status update, completeness/timeliness of site diaries, BOQ-to-purchase-request traceability, approval turnaround, invoice/payment visibility and client update response.
- Prepare a pilot feedback and issue-severity log. Do not put real financial transactions into UAT.
- These are preparation tasks only: no external client access is activated and no pilot invitations are sent until Checkpoint 7 release gates pass.

## Outstanding MVP acceptance work

1. Complete authenticated browser UAT for CRM/client/project/team, programme/progress/Site Diary, BOQ/procurement/partial and final receipt, finance invoice/payment, variations, management registers, client portal and role boundaries.
2. Complete client document/financial access testing with both sharing switches initially OFF; then use a designated pilot document and controlled client account to verify allowed and denied cases before enabling sharing.
3. Complete VEA live provider smoke test.
4. Complete a backup and restore/recovery drill and record evidence. Do not claim recovery readiness until a restore is verified.
5. Address or formally accept the leaked-password-protection warning before broader external access.
6. Complete pilot onboarding/admin guides and manual pilot organisation provisioning. Subscription/paid-tier entitlement lifecycle is not complete and must not be marketed as enforced.
7. Complete ordered PR review and merge sequence only after UAT and release-owner approval; then stage and verify the intended Production release under a separate approval.

## Automation platform decision — deferred

No automation platform is connected or required for the current MVP. Once core workflows and native integrations pass acceptance, trial Make first for regional familiarity and no-code connectors; evaluate Activepieces as the open-source/self-hosting alternative. This is a provisional market signal, not a verified Zimbabwe construction-industry usage survey. Compare both against a real BuildFlow workload and monthly run volume before selecting one.

## Next release boundary

Client document and financial sharing remain OFF until authenticated client access tests pass. Pilot invitations, wider external access, PR merges and Production deployment remain gated by the Checkpoint 7 release process.


## Execution update — 9 December 2026 (latest branch and CI position)

- Latest feature branch commit inspected: `4db4f8c85a4094ecd04db64b59bf08e2e4843c09` on `feature/client-portal-approved-sharing`.
- GitHub Actions BuildFlow CI run **#321** for this commit completed with conclusion **success**.
- Vercel Preview deployment `dpl_Go9axYmiMFnQusuTUW296RHuEZfo` for the same commit is **READY**: https://construction-8rvo45wmy-aemakazhe-9121s-projects.vercel.app.
- PR #35 remains Draft/open/unmerged; PR #36 remains Draft/open/unmerged and is stacked on PR #35. No Production application deployment has been performed.
- The latest CI and Preview results establish code/build readiness for this feature branch only. They do not establish authenticated end-to-end acceptance, external-client access acceptance, VEA runtime acceptance or recovery readiness.
- Added the persistent master register at `docs/BUILDFLOW_MASTER_COMPLETION_REGISTER.md` and pilot recruitment framework at `docs/BUILDFLOW_PILOT_RECRUITMENT_AND_SELECTION.md` on the feature branch. These are documentation deliverables and do not change the Production application.
- Provider account connections are deferred to the user's planned setup session tomorrow. No provider credentials were requested or changed in this work session.
- External client document and finance sharing remain OFF. Do not enable them until authenticated allowed/denied tests pass.


## Start-of-day execution update — 10 December 2026

- Rechecked PR #35 and PR #36: both remain Draft, open and unmerged; both report mergeable/clean. PR #36 remains stacked on PR #35.
- Rechecked latest branch head `df8efffd5cb44b717087457aee009cd0e833d6ff`: GitHub Actions BuildFlow CI run completed successfully.
- Vercel Preview for that exact documentation commit is now **READY**: https://construction-8lswh9w5b-aemakazhe-9121s-projects.vercel.app (deployment `dpl_6AssEDSGqcMVnPYfYJo8wAeyqZis`).
- This confirms CI and Preview build readiness only; it does not replace authenticated workflow UAT, external-client allowed/denied tests, VEA runtime acceptance or backup/restore evidence.
- No PR merge, Production deployment, provider connection, database change or client-sharing switch change was made in this review. Client document and finance sharing remain OFF pending authenticated tests.
