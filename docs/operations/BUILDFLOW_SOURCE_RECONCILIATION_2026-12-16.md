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
