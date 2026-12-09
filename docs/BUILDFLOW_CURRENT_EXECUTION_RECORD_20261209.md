# BuildFlow Current Execution Record — 9 December 2026

**Purpose:** Current operational snapshot for the first market-ready MVP. This record supersedes older status statements where deployment URLs, runtime versions or environment assumptions differ.

## Source of truth and release boundary

- Application repository: `ae-mak-gif/construction-os`.
- Vercel application: `construction-os`; Production is not being changed.
- Authoritative Supabase database: **BuildFlow Main**, project ref `amqknbijdjpcapwkeyyh`, region `eu-west-2`, status `ACTIVE_HEALTHY`.
- One shared multi-tenant database remains the MVP architecture. Do not provision one database per customer.
- Roadmap position: **Checkpoint 7 of 8 — MVP integration/release readiness**. Checkpoint 8 is controlled pilot acceptance.
- n8n remains deferred. Make/Activepieces are optional future orchestration layers, never the system of record.
- No Production deployment, live migration, destructive database change or PR merge is authorised by this record.

## Client portal: approved documents and financial summaries

- Feature branch: `feature/client-portal-approved-sharing`.
- PR: [#36 — Add approved client document and financial sharing](https://github.com/ae-mak-gif/construction-os/pull/36).
- Latest verified feature commit at time of record: `ed84da874f973e21eb3a0e374a3a3bb425b53e65`.
- GitHub Actions run #316 completed successfully.
- Vercel deployment `dpl_HNTY2JkrJisiaQWuSDzEL5DEu8rS` is **READY**:
  https://construction-5ljptvx3k-aemakazhe-9121s-projects.vercel.app
- The user has confirmed that the Client Portal Sharing controls are visible in Document Register and both **Share documents** and **Share financial information** are OFF.
- Read-only database verification confirms the displayed project name **BuildFlow Pilot Project** maps to project code **BF-PILOT-001**. Its active client share currently has `can_view_documents=false` and `can_view_financials=false`.
- The new migration `20261209130000_client_portal_documents_financials.sql` is present in this feature branch but is **not applied** to BuildFlow Main.
- Do not enable either share flag until the migration is separately approved and applied, and external-client access is tested.
- PR #36 remains Draft and unmerged. It is stacked on PR #35; do not merge it independently.

## Main database read-only checks

- BuildFlow Main is active and healthy.
- The required project/document/client-share/invoice/payment tables exist.
- The new client-sharing migration version is absent from Main's applied migration history.
- Supabase security/performance/health checks completed. The reported warning is **Leaked Password Protection Disabled**. No other warning-level issue was returned by this check.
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

## Outstanding MVP acceptance work

1. Complete authenticated browser UAT for CRM/client/project/team, programme/progress/Site Diary, BOQ/procurement/partial and final receipt, finance invoice/payment, variations, management registers, client portal and role boundaries.
2. Complete client document/financial access testing only after migration approval and application.
3. Complete VEA live provider smoke test.
4. Complete a backup and restore/recovery drill and record evidence. Do not claim recovery readiness until a restore is verified.
5. Address or formally accept the leaked-password-protection warning before broader external access.
6. Complete pilot onboarding/admin guides and manual pilot organisation provisioning. Subscription/paid-tier entitlement lifecycle is not complete and must not be marketed as enforced.
7. Complete ordered PR review and merge sequence only after UAT and release-owner approval; then stage and verify the intended Production release under a separate approval.

## Automation platform decision — deferred

No automation platform is connected or required for the current MVP. Once core workflows and native integrations pass acceptance, trial Make first for regional familiarity and no-code connectors; evaluate Activepieces as the open-source/self-hosting alternative. This is a provisional market signal, not a verified Zimbabwe construction-industry usage survey. Compare both against a real BuildFlow workload and monthly run volume before selecting one.

## User action required at the next release gate

The only production-sensitive approval still required for the client-sharing feature is explicit authorisation to apply the reviewed additive migration to BuildFlow Main. This approval must be separate from the broader instruction to continue implementation. The two sharing flags must remain OFF until migration and end-to-end access acceptance are complete.
