# BuildFlow source reconciliation record — 16 December 2026

## Purpose

Build one coherent, mainline-based candidate for the unified BuildFlow MVP without wholesale-merging the long-running integration branch, replaying its divergent commit history, or changing Production.

## Current source-control position

- Repository: `ae-mak-gif/construction-os`.
- `main`: `ba4f61795e5e568d07c59cb388603c6604975fc2`.
- Integration source: `integration/unified-market-mvp-preview`; it remains materially divergent from `main` (722 commits ahead and 9 behind at the start of this reconciliation). The 722 count is a history count, not a recommendation to cherry-pick or merge that history.
- Reconciliation branch: `reconciliation/buildflow-mainline-2026-12-16`, created directly from `main`.
- Current reconciliation branch comparison: **15 commits ahead, 0 behind** `main`.
- Current head: `52401d8369060206a91fdb636787a0607a5468e5`.
- Draft PR #43: https://github.com/ae-mak-gif/construction-os/pull/43 — OPEN, DRAFT, UNMERGED, based on `main`.
- PR #42 remains untouched, OPEN, DRAFT and UNMERGED, based on `feature/buildflow-bim-viewer`; it is not a mainline release PR.

## Candidate contents and decisions

The mainline candidate contains the adopted Product Doctrine, corrected eight-checkpoint roadmap, master completion register, Zimbabwe market scan and customer-discovery guide; reviewed application source/configuration/tests; BIM viewer, quantity and schedule code; VEA client route; CI and Dependabot configuration; and the currently deployed BuildFlow Main Edge Function source versions.

Edge Function sources captured from BuildFlow Main:
- `vea-chat` v22
- `vea-context` v4
- `integration-manager` v2
- `google-oauth` v2
- `send-communication` v1

The unreachable legacy specialist implementation after the active single-assistant return was removed from the candidate's `vea-chat` source so the active deployed path can typecheck cleanly. No Edge Function was redeployed. The temporary VEA parent-sync workflow was excluded because it performs automatic cross-branch merge/push operations.

A Checkpoint 4 Personal Profile editor was added to Settings. It lets the signed-in user maintain their own first name, last name, display name and phone. It uses the existing `profiles` RLS policies, which restrict reads and writes to the current `auth.uid()`; it also creates a missing self-owned profile row and refreshes the AuthContext identity after save. No database schema change was required.

A Free-plan backup and recovery runbook was added at `docs/operations/BUILDFLOW_BACKUP_RESTORE_RUNBOOK.md`. The master completion register now distinguishes a prepared runbook from a completed backup export or restore drill.

## Migration ledger reconciliation — still a release blocker

Read-only inspection of BuildFlow Main reports **73 applied migration-ledger entries**. The integration branch contains **72 SQL migration files**.

The inventory comparison found:
- 45 repository files with exact filename version/name matches to the live ledger.
- 16 files with matching descriptive names but different repository filename timestamps and live applied versions.
- 10 legacy unversioned files (`001_core.sql` through `010_rls.sql`) whose filenames do not encode the live timestamped versions.
- One repository-only migration, `011_security_hardening.sql`, with no matching live ledger entry.
- Two live-only ledger entries without a corresponding repository migration file:
  - `20261110112335_restore_buildflow_core_organization_schema`
  - `20261110113825_harden_updated_at_trigger_search_path`

The 16 timestamp mappings are:

| Repository filename version | Live applied version | Migration |
|---|---|---|
| 20261111130300 | 20261111110810 | role_permission_foundation |
| 20261111131500 | 20261111110926 | expose_permission_check_for_vea |
| 20261111133000 | 20261111111122 | extend_rbac_to_delivery_finance |
| 20261111134500 | 20261111111527 | role_management_and_security_audit |
| 20261111140000 | 20261111111802 | move_role_admin_functions_private |
| 20261111143000 | 20261111112221 | extend_rbac_to_remaining_modules |
| 20261111150000 | 20261111112724 | org_member_role_assignment |
| 20261113104542 | 20261113104621 | atomic_project_creation_and_initial_membership |
| 20261116120000 | 20261116095911 | live_notification_triggers |
| 20261116121500 | 20261116100126 | atomic_inventory_transactions |
| 20261116123000 | 20261116100338 | remove_duplicate_notification_policies |
| 20261116124500 | 20261116100502 | equipment_assignment_workflows |
| 20261116130000 | 20261116100659 | priority_foreign_key_indexes |
| 20261116131500 | 20261116100911 | consolidate_client_portal_select_policy |
| 20261118100000 | 20261118210659 | messages_channel_types |
| 20261201130000 | 20261201104936 | atomic_purchase_request_to_order |

### Source-provenance investigation

- The current repository file `20261111130300_role_permission_foundation.sql` has blob SHA `aceafbe523512e08f2bf518fe0dc235c4745e65a`. GitHub history shows the file was committed/updated at 11:07:38Z and 11:08:05Z on 11 November. The latter commit is five seconds before the live ledger's `20261111110810` version timestamp. The file body at that historical commit has the same blob SHA as the current integration-branch file.
- This is useful provenance evidence that the file may be the source for the applied RBAC migration, but the filename timestamp is still different and the Supabase migration ledger does not store the SQL body hash. It is therefore **not proof** that this exact body was applied under live version `20261111110810`. Do not rename, import as an exact match, or replay it on this evidence alone.
- The repository file `20261209122412_client_portal_documents_financials.sql` has a filename version matching the live ledger. Its GitHub history shows a commit at 12:25:46Z on 9 December with message “Align client portal migration with applied Main version”, later than the ledger version timestamp `20261209122412`. This supports that the repository copy was aligned to the live version, but the ledger still provides no body hash; retain the evidence and do not treat timestamp/name alone as cryptographic proof.
- The two live-only migration paths were not found in the inspected integration branch history. Their original SQL bodies remain unrecovered.

**Decision:** Do not copy the migration directory wholesale, rename files to manufacture version matches, create no-op placeholders, run `migration repair`, or apply/replay any SQL. The candidate retains the mainline base and does not import the divergent migration directory. Continue read-only provenance recovery and schema-effect comparison until a trustworthy migration baseline can be assembled.

## CI and Preview validation

- GitHub Actions run #489 on the application candidate passed BIM-to-BOQ and BIM-to-schedule safety tests, Deno typechecks for all five deployed Edge Functions, ESLint, TypeScript, production build and dependency-security.
- Run #493 on application head `d47ef5839cd4d0e78186f0944ff0952f0448368d` passed the same validation and dependency-security jobs after the Personal Profile editor was added.
- Vercel Preview for that application head is READY: https://construction-ejm7wfz8b-aemakazhe-9121s-projects.vercel.app
- The later commits updating the backup runbook and master register are documentation-only. They do not change application code; their latest Preview should be verified separately.
- A READY Preview or passing CI is not authenticated UAT. The Personal Profile editor still requires a signed-in acceptance test.

## Parallel workstream evidence and outstanding limits

- BuildFlow Main is ACTIVE_HEALTHY on the Free plan. No Supabase Development branches are available in the project. Do not create a new hosted project/branch or upgrade without separate cost approval.
- VEA Edge Functions remain active with JWT verification on `vea-chat` v22 and `vea-context` v4. Read-only logs for the last 24 hours showed no `vea-chat` or `vea-context` invocations; the observed function-edge requests were to `integration-manager`. VEA runtime acceptance therefore remains outstanding; static typechecking is not a runtime test.
- Two private-schema tables (`private.google_oauth_states` and `private.organization_integration_secrets`) have RLS enabled and no policies. Read-only privilege checks confirmed anon/authenticated have no SELECT or write privileges on those tables; this is consistent with their private-schema access boundary, not a reason to add broad policies.
- Supabase's current documentation says automatic daily backups are available on Pro, Team and Enterprise plans; Free projects should export data using the CLI and keep off-site backups. BuildFlow Main is Free. The backup runbook is prepared, but no manual export, Storage-object backup or local restore rehearsal has been performed.
- Leaked-password protection remains disabled in Supabase Auth and is a warning requiring a separate settings decision. No Auth setting was changed.
- BIM remains an integration-plus-viewer capability. No BIM migration has been applied; no isolated Development environment exists. Continue safe static tests and design/source preparation, not live schema deployment.

## Safety boundaries and next sequence

- Keep PR #43 DRAFT and PR #42 untouched. No merge, retarget, force-push or branch deletion.
- No Production migration, database/schema/data change, Edge Function deployment or Production deployment.
- No client document/financial sharing activation.
- No paid upgrade or new hosted Supabase resource.
- No claim of authenticated workflow acceptance based solely on CI or a READY Preview.
- Continue in parallel: migration-source recovery; independent UI/workflow completion; VEA static and later authenticated runtime acceptance; BIM static acceptance; and release/recovery preparation.
- Release remains gated on migration history, authenticated tenant/client boundaries, VEA acceptance or an explicit VEA exclusion decision, backup/recovery evidence, security settings decision and all three release gates.
