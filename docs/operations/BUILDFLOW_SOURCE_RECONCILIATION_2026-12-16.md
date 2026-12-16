# BuildFlow source reconciliation record — 16 December 2026

## Purpose

Create a coherent release candidate based on the repository default branch without wholesale-merging the long-running integration branch or changing Production. This record tracks evidence and decisions for the controlled reconciliation.

## Verified branch position

- Repository: `ae-mak-gif/construction-os`.
- `main`: `ba4f61795e5e568d07c59cb388603c6604975fc2`.
- Integration source: `integration/unified-market-mvp-preview` at `6178ffec1dbe8e702b8ed35eecb1ac50310b13ba`.
- GitHub compare: integration is 722 commits ahead and 9 behind `main`; merge base is `1120d44a7f868b0b64d4fd0acabc67c524245b19`.
- The 722 figure is a history count, not a recommendation to cherry-pick or merge 722 commits. The compare endpoint exposes a capped commit sample; decisions must be based on the final trees, dependency map and tests.
- PR #42 remains OPEN, DRAFT and UNMERGED, with head `6178ffec...` and base `feature/buildflow-bim-viewer`. Its reported mergeable status applies to that feature-branch base, not to `main`.

## Reconciliation workspace

- Created `reconciliation/buildflow-mainline-2026-12-16` directly from `main` at `ba4f6179...`.
- Imported the governing Product Doctrine, corrected eight-checkpoint roadmap, master completion register, Zimbabwe market scan and customer-discovery guide in one documentation commit:
  `605e699d445a244638d67e199b29008448fb5d68`.
- The roadmap and master register were corrected where older notes still labelled BIM as Checkpoint 4; the adopted Product Doctrine places BIM at Checkpoint 6.
- The reconciliation branch is currently one commit ahead of `main`, zero behind, and contains only those five reviewed documentation files. Its Preview deployment is READY:
  https://construction-llhu7a0fk-aemakazhe-9121s-projects.vercel.app
- PR #42 and its source branch have not been modified.

## What the nine main-side commits contain

The nine commits unique to `main` since the common ancestor include transient `mcp.json` add/delete activity, a BIM schema proposal that was subsequently reverted, and RBAC/release documentation changes. The net comparison shows a small documentation delta rather than nine independent application feature sets. Preserve the current `main` tree as the base; do not replay these commits onto the candidate.

## Migration ledger reconciliation — blocking technical dependency

Read-only inspection of BuildFlow Main reports 73 applied migration-ledger entries. The integration branch contains 72 SQL migration files.

Name/version comparison found:
- 45 migration files whose filename versions match the live ledger exactly.
- 16 migrations with a matching descriptive name but a different timestamp/version between the repository filename and the live ledger.
- One repository migration, `011_security_hardening.sql`, with no matching live ledger entry.
- Two live ledger entries without a corresponding repository migration file: `restore_buildflow_core_organization_schema` and `harden_updated_at_trigger_search_path`.

This mismatch means the migration directory must not be copied or replayed wholesale. A timestamp mismatch can make an already-applied migration appear pending to the CLI. Before importing migration files, reconcile each exact SQL body and version against the recorded database history and repository history. Do not apply, repair or rename migrations in BuildFlow Main during this exercise.

## Source-tree scope

The integration tree has substantial content not present in `main`, including:
- 49 documentation files;
- construction UI and workflow components/pages;
- VEA and integration Edge Functions;
- a large set of SQL migrations;
- BIM viewer, quantity mapping and schedule mapping code;
- tests, build configuration and dependency changes.

Shared high-impact application files also differ, including `src/App.tsx`, `src/context/AuthContext.tsx`, navigation/layout, CRM, Client Portal, Finance, Management, Operations, Login and VEA. These require coherent feature-group review and CI, not wholesale file replacement without inspection.

## Reconciliation method

1. Preserve `main` as the candidate's ancestry and source of truth for the nine main-side commits.
2. Import reviewed, non-conflicting documentation in coherent groups; retain the Product Doctrine as the authority for checkpoint names/order.
3. Map feature groups and shared-file dependencies before importing application code.
4. Reconcile the SQL migration ledger separately. Import only exact, verified migration files; quarantine unmatched or duplicate timestamp variants until resolved.
5. Integrate application changes in dependency order: core data/auth contracts, operational modules, connected workflows, client boundary, VEA/integrations, BIM and performance.
6. Run focused tests after each group, then full CI and a Preview deployment for the assembled candidate.
7. Keep the candidate as a Draft PR until authenticated UAT, tenant/client boundary, backup/restore and release-gate evidence are complete.

## Safety boundaries

- No merge or retarget of PR #42.
- No force-push or deletion of source branches.
- No Production migration, schema/data change, environment change or deployment.
- No client-sharing activation, paid upgrade or new hosted Supabase resource.
- No claim of authenticated workflow acceptance based solely on CI or a READY Preview.


## Detailed migration timestamp mismatches

The following repository filenames have a descriptive name matching a live ledger entry but a different version timestamp. These must be reconciled before the migration directory is promoted:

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

The ten initial numbered files (001–010) are legacy, unversioned filenames; the live ledger records their applied versions with timestamped IDs (20261110112825 through 20261110112914). They must not be replayed or renamed until the SQL bodies are reconciled. The repository-only `011_security_hardening.sql` is not recorded as applied. The live-only entries are `20261110112335_restore_buildflow_core_organization_schema` and `20261110113825_harden_updated_at_trigger_search_path`.

## Additional reconciliation actions

- Imported the 57-file application/configuration/test group from the accepted integration source tree onto this main-based candidate.
- Added Edge Function source from the live BuildFlow Main deployments, rather than importing the divergent source copies from the integration branch. Captured versions: `vea-chat` v22, `vea-context` v4, `integration-manager` v2, `google-oauth` v2 and `send-communication` v1.
- Added the CI and Dependabot workflows. The temporary VEA parent-sync workflow was intentionally excluded because it performs an automatic merge and push.
- Opened Draft PR #43 against `main` for CI and Preview validation. It is not authorised for merge.
- The first Preview build surfaced four ESLint errors in the deployed Deno Edge Function sources because the browser/Node lint configuration was also applied to Deno files. The candidate now excludes `supabase/functions/**` from ESLint and validates all five deployed functions with Deno typechecking instead. The follow-up CI and Preview runs are pending at the time of this record.
