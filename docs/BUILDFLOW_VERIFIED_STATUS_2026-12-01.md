# BuildFlow verified status — 1 December 2026

This current status note supersedes historical environment, table-count and migration-ledger statements in earlier audit documents.

## Backend and security
- Sole surviving BuildFlow Supabase project: BuildFlow Main (amqknbijdjpcapwkeyyh, eu-west-2). The former second project was deliberately deleted to preserve Free-plan capacity.
- Current database: 57 public tables, all 57 with RLS enabled; 70 migration-ledger entries.
- Repository migration directory: 69 SQL files. The original buildflow_vea_foundation and tighten_vea_access_and_tenant_links SQL files have been restored from the VEA foundation branch. One ledger name still has no recovered source file: restore_buildflow_core_organization_schema. The ledger name harden_updated_at_trigger_search_path corresponds to repository-only 011_security_hardening.sql; the live set_updated_at() function has the expected pg_catalog/public search_path.
- Two atomic_project_creation_and_initial_membership files at versions 20261113104542 and 20261113104621 are byte-for-byte identical, while both versions appear in the database ledger. Preserve both historical entries.
- Fourteen other migration filename timestamps differ from their ledger versions; their migration name suffixes match. No SQL was replayed and no ledger rows were edited.
- Private integration tables have no SELECT grants for anon or authenticated; anon has no private-schema USAGE. Authenticated has schema USAGE but no privileges on those tables. Keep them server-only.
- Leaked-password protection is unavailable on the current Supabase Free plan; this remains a documented residual risk.

## VEA
- BuildFlow Main vea-chat is ACTIVE at version 18 with JWT verification enabled.
- Five specialist workstreams are defined: Project, Finance, Procurement, Operations and Risk, followed by Executive synthesis.
- Operations and Risk use existing permitted database agent keys people_workforce and risk_compliance.
- Specialist contexts now use table-specific evidence fields (including site plant, materials and safety), bounded text, one evidence row per project/table, and explicit query-cap/truncation indicators.
- The authenticated six-project acceptance test remains outstanding; no pass is presumed.

## CI and deployment
- cross-spawn was updated through npm-generated lockfile remediation to 7.1.2.
- PR #3 CI run 190 passed dependency-security, lint, typecheck and production build.
- PR #3 Preview deployment for commit 0591619dc54b03945ae4b8cad968322e67aa2a1e is READY.
- No PR has been merged and no Production deployment or Production environment variable was changed.

## Release blockers
- PR #1 remains non-mergeable against main and needs conflict resolution before dependent PR integration.
- Production environment values are sensitive and cannot be verified through the connected tools. Preview/Production isolation remains unproven.
- Backup/restore rehearsal has not been verified.
- The final authenticated VEA test, pilot acceptance and commercial approval remain outstanding.
