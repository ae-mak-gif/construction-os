# BuildFlow implementation roadmap

This roadmap advances the existing Construction OS / BuildFlow repository. It is an implementation plan, not a rebuild. Preserve the current React + Vite application, Supabase project, GitHub repository and Vercel project unless a later decision explicitly changes them.

## Operating principles
- GitHub is the canonical source of truth; use feature branches and pull requests.
- Vercel is the primary hosting and deployment platform.
- Supabase is the system of record for application data, identity and file storage.
- Keep Demo, Development and Production data/services isolated. Never point a public demo at production data.
- Treat the existing UI as a product prototype until each module is backed by tested persistence and authorization.
- Do not reapply the existing SQL migration files to the live database blindly. The live schema exists but migration history is empty; first establish a verified baseline.
- Do not connect paid n8n hosting until the core data model, events and environment boundaries are stable.

## Delivery sequence and exit criteria

### 0. Stabilisation and source control — completed on feature branch
- Align frontend queries with the live Supabase schema.
- Add prebuild lint and typecheck gates; add a GitHub Actions workflow for pull requests and main-branch pushes.
- Record the current live schema and migration-history discrepancy.
- The initial lint and TypeScript findings have been addressed; keep the automated dependency, lint, typecheck and build gates green on every stacked PR.
- Exit achieved: the feature-branch Vercel preview passes lint (0 errors, 2 non-blocking Fast Refresh warnings), typecheck and Vite production build. No production schema or deployment change was made.

### 1. Authentication, organisation context and tenancy
- Complete sign-in, sign-out, session restoration, loading/error handling and profile fallback.
- Filter memberships to active rows; fail closed for no active membership or multiple memberships until an organisation selector is implemented.
- Define the supported membership lifecycle and organisation selection for users belonging to more than one organisation.
- Enforce active membership and tenant scoping consistently in application queries and RLS.
- Separate platform administration, organisation administration, project roles and client-portal access.
- Exit: tests prove cross-organisation reads/writes are denied and each role has only its intended permissions.

### 2. Database baseline and migration discipline
- Introspect every public table, column, constraint, index, trigger, function and policy from the live project.
- Compare that snapshot with supabase/migrations/001_core.sql through 010_rls.sql.
- Determine which SQL was applied manually and why the migration ledger is empty.
- Create a reviewed baseline/reconciliation plan; do not mark old migrations as applied or replay them until equivalence is demonstrated.
- Exit: schema is reproducible in a clean non-production Supabase project and the migration ledger accurately reflects the baseline.

### 3. Security and operational readiness
- Review every RLS policy against tenant and role requirements, including notifications, documents, messages and client access.
- Publish the security/RLS target matrix and adversarial test plan in `docs/SECURITY_RLS_MATRIX.md`.
- Fix function search paths; enable leaked-password protection; review indexes based on query plans and workload rather than deleting unused indexes blindly.
- Verify secrets and environment variables independently in Demo, Preview/Development and Production.
- Exit: security review passes, no service-role secret is exposed to the browser, and tenant-isolation tests pass.

### 4. Environment separation
- Define isolated Supabase projects or equivalent isolated data resources for Demo, Development and Production.
- Configure Vercel Production, Preview and Demo/custom environments with distinct credentials and data.
- Seed synthetic demo records only; prohibit real customer data in demo.
- Decide public demo access and Vercel protection/custom-domain rules.
- Exit: a demo login and preview deployment cannot read or write production data.

### 5. Core operational workflow (first live vertical slice)
Connect the end-to-end workflow in this order:
1. CRM enquiries and clients
2. Project creation and project membership
3. Tasks, milestones and updates
4. BOQ and estimates
5. Suppliers and procurement requests/orders
6. Inventory receipts/issues
7. Expenses, invoices and payments
8. Dashboard and project reporting

For each module: define data contracts, typed repository/service functions, loading/empty/error states, validation, audit trail, RLS and integration tests. Remove mock data only after the live path is verified.
- Exit: one complete project can move from enquiry through procurement and finance with persisted, tenant-scoped records.

### 6. Remaining operational modules
- HR/staff and resource allocation
- Workshop/work orders
- Equipment and maintenance
- Risk, quality, inspections and corrective actions
- Communications, notifications and activity feed
- Reports and exports
- Client portal with explicit client identity, project-level permissions and approval/document scopes
- Exit: every production-facing screen is backed by a documented, permission-tested workflow.

### 7. Documents and AI
- Configure Supabase Storage buckets, private access policies, signed URLs, metadata, versioning and retention.
- Connect AI through a server-side function or controlled backend; never expose provider secrets in Vite/browser variables.
- Add tenant-scoped retrieval, citations to source documents, human approval for consequential actions and usage/cost controls.
- Exit: uploads, downloads and AI answers respect tenant and project permissions and are auditable.

### 8. Automation and integrations
- Introduce a transactional outbox/event model before workflow automation.
- Then connect n8n for notifications, reminders, document workflows and integrations (email, calendar, WhatsApp/SMS) using idempotent, retryable workflows.
- Keep credentials server-side and log delivery status.
- Exit: automations can safely retry without duplicate invoices, orders, messages or other business actions.

### 9. Release validation
- Automated unit, integration, RLS and end-to-end tests.
- Backup/restore rehearsal, monitoring, error reporting, audit logs and operational runbooks.
- Performance testing with realistic multi-organisation data.
- Controlled pilot, acceptance sign-off and rollback plan.
- Exit: production release checklist signed off; demo, development and production boundaries verified.

## Immediate next work
1. Complete the authentication profile and active-membership guard; feature-branch lint, typecheck and build now pass.
2. Create an isolated Development Supabase environment and configure Vercel Preview to use it; current Preview and Production variables are shared across both targets.
3. Review auth/membership state transitions and implement an explicit organisation selector before enabling multi-organisation users.
4. Complete column/constraint/index/function/policy-level comparison of the live schema with migrations 001-010; table-name parity is confirmed but full equivalence is not.
5. Security/RLS matrix and test plan are now documented; implementation and adversarial tests remain blocked on isolated Development.

## Status update — 11 November 2026
This section supersedes the earlier `Immediate next work` list above.

### Completed since the original roadmap was written
- A dedicated `buildflow-dev` Supabase project is active and healthy.
- Vercel Preview for `fix/auth-profile-schema-alignment` has branch-specific Development Supabase URL and publishable-key entries.
- Shared Supabase environment entries are now Production-only; other Preview branches fail closed until separately configured.
- Development migration `20261111072421_secure_message_notification_scope` restricts notifications to recipients and messages to participants.
- The Development `set_updated_at` function has a fixed safe search path.
- CI is SHA-pinned and separates lint/typecheck/build validation from the dependency security audit.
- Vite 8.3.8 and `@vitejs/plugin-react` 6.3.0 are installed; the latest remediation run passed lint (0 errors), TypeScript and production build.
- High-severity npm audit findings have been cleared. Eleven lower-severity findings (9 moderate, 2 low) remain under review.
- Weekly Dependabot updates are configured for npm and GitHub Actions.

### Remaining release blockers
1. Agree and implement the organisation role/permission model before enabling role-aware CRUD.
2. Complete project membership, document visibility, client identity and private Storage policies.
3. Complete a verified Development schema baseline against migrations 001–010.
4. Enable Supabase leaked-password protection if the project's plan supports it; Supabase documents this feature as Pro and above.
5. Add automated unit, integration, cross-tenant RLS and end-to-end tests using dedicated Development test identities.
6. Complete live write workflows for Finance and remaining operational modules; replace demo-only AI, communications and client-portal paths with explicitly scoped implementations.
7. Build and test the requested Google Drive, accounting, online payment and Virtual Executive Assistant integrations. Listing them as ready-to-connect is not equivalent to completed OAuth or API workflows.
8. Review and resolve the remaining 9 moderate and 2 low dependency advisories.
9. Rebuild and validate the latest Preview after the current branch commits. Do not test against Production.
10. Keep PR #1 in Draft until the above release gates are accepted. Do not merge or deploy Production as part of this work.

### Environment and production safety
Production Supabase schema/data, Production environment values and Production deployment have not been changed. No Production migrations, interactive tests, PR merge or Production deployment have been performed.


## Verified Development status — 1 December 2026

This update records a read-only inspection of the active Development project and the current operational Preview. It supersedes older statements that the Development migration ledger was empty.

### Development database snapshot

- Supabase Development project `amqknbijdjpcapwkeyyh` is `ACTIVE_HEALTHY`.
- The live migration ledger contains **70 entries**.
- The repository branch `fix/auth-client-access-stabilisation` contains **67 SQL migration files**.
- All **57 of 57 public tables** have RLS enabled; the public schema currently has **221 RLS policies**.
- The current Supabase Security Advisor reports one warning: leaked-password protection is disabled.
- The current Performance Advisor identifies **35 foreign-key constraints without a covering index**. Do not add or remove indexes indiscriminately; assess actual query plans and workload first.

### Migration reconciliation findings — not yet resolved

A filename/name comparison found:

1. The original SQL for `buildflow_vea_foundation` and `tighten_vea_access_and_tenant_links` has been recovered. One ledger entry remains without recovered source SQL: `restore_buildflow_core_organization_schema`. The ledger name `harden_updated_at_trigger_search_path` corresponds to repository-only `011_security_hardening.sql`.
2. One repository file has no same-name ledger entry: `011_security_hardening.sql`.
3. The ledger contains two entries named `atomic_project_creation_and_initial_membership`, at versions `20261113104542` and `20261113104621`.
4. Sixteen timestamp comparisons differ between timestamped repository filenames and the ledger versions for matching migration names. Some may reflect later file renames, but that must be verified against the actual SQL contents and execution history.

These findings are a reconciliation inventory, **not proof that the live schema is incorrect**. No migration was replayed, renamed, deleted, marked as applied, or otherwise changed. Do not apply any migration or rewrite the ledger until each discrepancy is traced to its exact SQL content and execution history.

### Current Preview and workflow verification

- PR #19 remains Draft/open. Its latest commit is `c4d407798b9bbc34b34bfd86aaab923adab522f3`.
- GitHub Actions BuildFlow CI run #178 completed successfully.
- The corresponding Vercel Preview is READY and returned HTTP 200. This verifies that the page is served, not that authenticated business workflows pass.
- PR #19's remaining focused product-use checks are Tasks, BOQ, Procurement and the project activity timeline using an authenticated Development account.
- Role-based browser UAT, client-portal boundary checks and the fresh six-project VEA smoke test remain acceptance tasks. They require authenticated user sessions and must be completed against Development, never Production.

### Checkpoint decision

Checkpoint 1 remains **in progress**. Do not advance to Checkpoint 2 or merge the draft PR chain until migration discrepancies are reconciled, effective Preview/Production backend separation is verified, and authenticated role/tenant UAT evidence is recorded. The leaked-password warning should be enabled if the plan permits, or explicitly documented as an accepted pilot limitation by the project owner.

### Change safety

This update is documentation only. No Supabase schema/data, credentials, environment variables, Production deployment, or pull-request merge was changed.


## Verified status update — 1 December 2026
This section supersedes older statements in this document about an empty migration ledger or the existence of separate BuildFlow Development and Production Supabase projects.

- The sole surviving BuildFlow Supabase project is **BuildFlow Main** (amqknbijdjpcapwkeyyh, eu-west-2). The former second project was deliberately removed to preserve Free-plan capacity. Do not recreate it or target its former project reference.
- BuildFlow Main is ACTIVE_HEALTHY. The current inspection found 57/57 public tables with RLS enabled and 70 migration-ledger entries. The repository now contains 69 migration SQL files. The ledger/file reconciliation is still open; do not replay, mark applied, rename or delete migration history until equivalence is demonstrated.
- Two private integration tables with RLS enabled and no policies (private.google_oauth_states, private.organization_integration_secrets) have no SELECT grants to anon or authenticated and no USAGE on the private schema for those roles. Their server-only access model is intentional; retain this restriction. Supabase leaked-password protection remains unavailable on the current Free plan and is a documented residual limitation.
- The sole surviving BuildFlow Main `vea-chat` Edge Function is ACTIVE at version 20 with JWT verification enabled. It now executes exactly three priority specialists — Project (`project_intelligence`), Finance (`business_finance`) and Operations (`people_workforce`) — followed by Executive synthesis. BOQ/procurement/supplier fulfilment is folded into Finance and Operations; risks, quality and safety observations are folded into Project and Operations. Table projections were checked against the live schema. The context builder preserves all authorised project entries, compacts evidence to fit provider limits, and explicitly flags omitted record details. The authenticated six-project acceptance test is still required; no result is presumed. If all specialists fail, the API now returns per-agent failure reasons and a failure-stage marker for diagnosis.
- Preview deployments currently use BuildFlow Main. Production's sensitive Supabase environment values cannot be independently verified through the connected account tools. Preview/Production data isolation is therefore not proven. Do not promote the database, alter Production environment variables or deploy a new Production release until the single-backend isolation plan is approved and tested.
- GitHub CI's lint, typecheck and production build jobs pass on the current PR #3 branch. The cross-spawn 7.0.6 finding has been remediated by an npm-generated lockfile update to 7.1.2. PR #3 CI run #186 passed both dependency-security and all build validation jobs.
- PRs remain Draft and unmerged pending security, migration, VEA acceptance, dependency and environment gates. Preserve existing user data and do not bypass the eight sequential checkpoints.


## Migration reconciliation findings — 1 December 2026
- The 70-entry database ledger and 69 repository SQL files are not a one-to-one mapping. Do not repair this by replaying SQL or editing the ledger.
- The repository-only file 011_security_hardening.sql matches the live public.set_updated_at() function definition (search_path is pg_catalog, public). This semantically accounts for the ledger entry harden_updated_at_trigger_search_path; it is a filename mismatch, not an unaccounted schema change.
- Original SQL for buildflow_vea_foundation (20261111102642) and tighten_vea_access_and_tenant_links (20261111102941) has been recovered from the VEA foundation branch and restored to the repository; their corresponding VEA tables exist in the live schema and neither migration was replayed. One ledger entry remains without recovered source SQL: restore_buildflow_core_organization_schema (20261110112335). Retain the live schema and ledger unchanged until that original source or a verified baseline is available.
- The duplicate atomic_project_creation_and_initial_membership entries at versions 20261113104542 and 20261113104621 point to two repository files whose contents are byte-for-byte identical. Treat the duplicate as historical evidence; do not delete either ledger row.
- Fourteen other ledger/file timestamp mismatches are filename-only discrepancies where the migration name suffix matches: role_permission_foundation, expose_permission_check_for_vea, extend_rbac_to_delivery_finance, role_management_and_security_audit, move_role_admin_functions_private, extend_rbac_to_remaining_modules, org_member_role_assignment, live_notification_triggers, atomic_inventory_transactions, remove_duplicate_notification_policies, equipment_assignment_workflows, priority_foreign_key_indexes, consolidate_client_portal_select_policy, and messages_channel_types. Reconcile names in documentation or a reviewed baseline, not by rewriting applied history.
- Security advisor INFO findings for private.google_oauth_states and private.organization_integration_secrets are consistent with server-only tables: neither anon nor authenticated has table SELECT grants; anon lacks private-schema USAGE; authenticated has schema USAGE but no table privileges. No client policy should be added merely to silence the advisor.
- PR #1 currently diverges from main (210 commits ahead, 7 behind) and GitHub reports it as not mergeable. Resolve its conflicts before integrating PR #3 or downstream branches. No PR was merged.


## Checkpoint 3 packaging and entitlement verification — 1 December 2026
A read-only schema inspection found no public database tables or columns for subscription plans, entitlements, billing or tier assignments. The commercial pilot documentation exists in the stacked PR #20, but that documentation is not evidence of application-level tier enforcement. Treat Checkpoint 3 as outstanding until the organisation plan/tier record, feature entitlements, VEA limits, upgrade/downgrade rules, usage accounting and role-aware enforcement are implemented and tested. Do not create paid billing integrations or charge users as part of the current free-tier release work.
