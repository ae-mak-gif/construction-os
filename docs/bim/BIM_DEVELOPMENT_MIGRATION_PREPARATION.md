# BIM Development Migration Preparation — BuildFlow Main

**Status:** Preparation only; no database migration or storage change has been applied.
**Target:** A genuinely isolated Supabase Development database derived from BuildFlow Main's schema and migration history.
**Application candidate:** `integration/unified-market-mvp-preview` / Draft PR #42.
**Authoritative live project:** BuildFlow Main (`amqknbijdjpcapwkeyyh`, `eu-west-2`).

## Decision

Do not apply BIM DDL to BuildFlow Main. The current Vercel Preview uses BuildFlow Main, so a Preview deployment is not a database-isolated Development environment. Supabase currently reports no Development branches. Keep the existing project as the authoritative live database and use a separate Supabase Development branch or separately approved Development project for schema and authenticated acceptance.

Preferred option: a Supabase Development branch within BuildFlow Main, if its quoted cost is acceptable and the feature is available on the current plan. It preserves the existing project/organisation context while providing a separate database reference and schema. A separate Supabase project is the fallback if branching is unavailable or uneconomic. A schema named `development` inside the same database is not an acceptable isolation boundary for this migration because shared roles, extensions, storage, functions, secrets, and accidental cross-environment writes remain possible.

## Six preparation and execution actions

1. **Preserve the live boundary.** Keep BuildFlow Main unchanged; do not apply, merge, reset, or seed anything into it. Keep external-client sharing permissions disabled. Do not merge PRs or deploy Production as part of this work.
2. **Reconcile the migration inputs.** Review `BIM_SCHEMA_PROPOSAL.sql` and `BIM_EXTRACTION_PROVENANCE_SCHEMA_PROPOSAL.sql` together with the existing live schema, migration ledger, private permission helpers, storage model, BOQ and schedule composite keys. Treat both SQL files as review-only proposals, not executable migrations.
3. **Resolve isolation and cost.** Confirm the intended Supabase organisation and obtain the exact branch cost/recurrence before creating a Development branch. No branch or project is to be created until the quoted cost is understood and explicitly accepted. The current Preview's branch-scoped Vercel variables must not be mistaken for a separate database.
4. **Generate one ordered, timestamped migration set.** Once the target exists and is confirmed Development-only, use the Supabase CLI to generate and reconcile the migration(s) from the reviewed SQL. Preserve migration history; do not use `apply_migration` as a substitute for creating the committed migration files. Separate core BIM workspace tables/policies from trusted extraction/provenance tables if this makes review and rollback safer.
5. **Dry-run and acceptance in Development.** Apply only to the isolated Development target. Run schema/foreign-key/index checks, Supabase advisors, authenticated positive and negative RLS tests for Admin, Organisation Admin, Project Manager, Site Manager and Finance User, cross-organisation/project denial tests, private storage upload/read/immutability tests, and IFC/BCF fixture tests. Test that client accounts cannot inherit internal BIM access. Record evidence and defects.
6. **Promote only after a separate release gate.** Reconcile the tested migration against the then-current BuildFlow Main migration history, verify backup/recovery and a rollback/forward-fix plan, obtain explicit Production migration approval, then apply once in a controlled window and verify. Do not automatically merge a Development branch into Production.

## Evidence checked on 16 December 2026

- BuildFlow Main reports `ACTIVE_HEALTHY`, PostgreSQL 17.11, region `eu-west-2`.
- Supabase Development branch list is empty.
- Live migration ledger contains the established BuildFlow core, RBAC, client portal, procurement and integration migrations; no BIM migration is recorded.
- Read-only catalogue query found no `bim_models`, `bim_model_versions`, `bim_elements`, `bim_issues`, `bim_extraction_runs`, or `bim_element_measurements` tables in `public`.
- The current unified Preview is Vercel READY, but its configured Preview Supabase endpoint is BuildFlow Main; therefore it is not database-isolated.
- PR #39 and PR #40 contain the BIM workspace/viewer and review-only SQL proposals. PR #42 is the unified Draft Preview candidate. No PR is merged by this preparation.
- The unified branch's BIM acceptance register already defines role, tenant, private-storage, IFC/BCF, extraction, BOQ and schedule acceptance scenarios; these remain acceptance criteria, not completed tests.

## Review points before migration generation

- Confirm every composite foreign key references an exact unique key on the parent table and cannot cross organisation, project, model or model-version boundaries.
- Confirm all exposed BIM tables have RLS enabled and least-privilege grants; no anonymous access.
- Confirm trusted extraction writes are service-worker-only, idempotent, source-hash attributed and immutable to browser clients.
- Confirm browser quantity previews remain non-persistent and cannot update BOQ, budget, cost, procurement or programme records.
- Confirm storage buckets are private, paths are tenant/project/model-version scoped, source IFCs are immutable, and existing project-document/client-sharing policies are untouched.
- Confirm role permission keys are inserted only after the permission catalogue is extended, and avoid silently overwriting existing role decisions.
- Review cascade/restrict behaviour, nullable version references, indexes, audit events, trigger search paths and update-column grants.

## Parallel work that can continue without a Development database

- Keep BIM viewer, IFC parsing/preview, BOQ suggestion and schedule suggestion work in code/CI with synthetic fixtures only.
- Prepare and maintain automated IFC2x3/IFC4/IFC4.3 and BCF 2.1/3.0 fixture tests.
- Complete VEA static/runtime test design and authenticated-session test instructions.
- Continue release-gate evidence, backup/restore planning and customer-facing module catalogue wording.
- Keep tier prices and entitlement assignments provisional.

## Explicit blockers / approvals

- Supabase branch/project creation: blocked pending exact cost quote and user acceptance.
- Applying BIM migration to any database: blocked until isolated Development target and migration review are complete.
- Production migration, PR merge, Production deployment, client-sharing enablement: require their separate explicit approvals.

## Free-plan isolation investigation — 16 December 2026

- The organisation is on the Free plan and its two active project slots are occupied by BuildFlow Main and InsurAssist. The existing `tishande-platform-dev` project is paused/inactive.
- With the user's approval to investigate and restore the existing Development project, a restore was attempted. Supabase rejected it because the owner has reached the maximum of two active Free projects. No project was resumed, paused, deleted, upgraded or otherwise modified.
- Do not pause InsurAssist to free a slot; it is a separate active product. Do not upgrade the organisation solely to obtain a BIM branch without a separate cost decision.
- The no-cost next route is a local Supabase development stack using the Supabase CLI and Docker, which avoids consuming another hosted project slot. It can support migration generation and synthetic-fixture testing; authenticated cloud UAT and hosted Storage acceptance still require an isolated hosted target.
- The Supabase deployment guidance confirms local CLI development works on all plans, while hosted Preview Branching requires Pro: https://supabase.com/docs/guides/deployment
- Therefore the BIM SQL remains unapplied. Continue code/CI fixture work and prepare the local migration workflow; keep hosted Development restoration blocked until a free slot is genuinely available or a separately approved cost path is chosen.
