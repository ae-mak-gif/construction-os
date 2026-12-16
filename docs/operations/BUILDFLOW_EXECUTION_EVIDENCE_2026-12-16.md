# BuildFlow execution evidence update — 16 December 2026

**Candidate:** `integration/unified-market-mvp-preview`
**Pull request:** [#42 — Unified market MVP Preview candidate](https://github.com/ae-mak-gif/construction-os/pull/42)
**Candidate head at time of verification:** `48b9d51c55e7b81a1dd205aae0f2531f462a3c62`
**Latest Preview:** https://construction-5lc1ys2bg-aemakazhe-9121s-projects.vercel.app
**Release boundary:** Draft and unmerged. No Production deployment or migration.

## Verified candidate position

- PR #42 remains open, Draft, mergeable and unmerged.
- GitHub Actions run #466 completed successfully for the candidate head. Dependency-security and validation jobs passed.
- Vercel deployment `dpl_Fq3XrsEpW6ktyLjj2mw6N3suPcBX` is READY.
- Founder has completed the Preview tests and accepted that it works well for this stage. This is Preview acceptance only; it is not merge, Production, migration or client-sharing approval.
- The BIM Workspace message was corrected to state accurately that the BIM schema is not available in the environment connected to Preview. This is a copy correction, not a schema installation.

## Environment and BIM

- BuildFlow Main (`amqknbijdjpcapwkeyyh`) is `ACTIVE_HEALTHY`; the organisation plan is Free.
- The live BuildFlow Main migration ledger contains no BIM migration. Read-only catalogue inspection found no BIM workspace tables in `public`.
- The BuildFlow Main Development branch list is empty.
- The paused `tishande-platform-dev` project could not be restored: Supabase rejected the request because the owner already has two active Free projects (BuildFlow Main and InsurAssist). No active project was paused and no project was changed.
- BIM DDL and Storage policy changes remain unapplied. The local Supabase CLI/Docker route is the no-cost next path for migration authoring and synthetic-fixture tests; hosted authenticated Development acceptance remains blocked by the Free project limit.

## VEA

- `vea-chat` is ACTIVE at version 22 with JWT verification enabled.
- `vea-context` is ACTIVE at version 4 with JWT verification enabled.
- Static inspection confirms the context function validates the caller's user token and uses that user's JWT for read-only, RLS-enforced queries.
- The chat function currently implements the Projects, Finance and Operations specialist scopes behind the current single-assistant flow; it calls Groq and returns an explicit error for an empty provider completion.
- A read-only log query found zero requests to `vea-chat` or `vea-context` in the last 24 hours. This is not evidence of a successful runtime conversation. A live authenticated user-session test is still required; no test was fabricated or performed using another user's session.

## Integrations and external sharing

- Read-only counts on BuildFlow Main: `organization_integrations = 0`, `private.organization_integration_secrets = 0`.
- All four client-sharing flags remain false for every `client_project_shares` row (zero enabled rows).
- Integration Edge Function is ACTIVE with JWT verification enabled. Google OAuth callback is ACTIVE with JWT verification disabled as required for the callback entry point; its state validation and token handling still require an authenticated provider-connection test.
- Provider credentials, Google Drive access, accounting sync, payment gateway and customer email sending are not proven connected by the current database state. n8n remains deferred.

## Security and recovery

- Supabase Security Advisor reports leaked-password protection disabled (warning). Two informational findings report RLS enabled with no policies on private OAuth-state and integration-secret tables; these are private-schema tables and must not be given broad policies merely to clear the notice.
- Supabase Health checks returned no issues.
- The backup/restore runbook exists, but no logical database export, off-site protected copy, Storage object backup or isolated restore rehearsal has been evidenced. These remain release-gate blockers.
- The current Free plan does not include hosted daily backups or leaked-password protection. Do not enable paid features or upgrade without a separate cost decision.

## Eight-checkpoint position

1. **Application foundation, security and environments — DONE***: existing baseline accepted; do not repeat audits absent a verified defect. Production certification remains separate.
2. **Core modules and operational workflows — PREVIEW ACCEPTED; workflow evidence incomplete**: founder accepted the unified Preview. Authenticated role-based end-to-end journeys still need recorded acceptance.
3. **Organisation onboarding, commercial tiers and entitlements — IN PROGRESS**: tier prices and allocations remain provisional; no subscription enforcement should be treated as final.
4. **VEA — IMPLEMENTED; RUNTIME ACCEPTANCE PENDING**: authenticated live conversation and grounded data checks outstanding.
5. **Integrations and automation — IN PROGRESS**: no provider records are configured; prove one provider workflow end-to-end before describing an integration as connected. n8n deferred.
6. **Release readiness — IN PROGRESS**: Preview and CI pass; backup/recovery, role/client boundary evidence and security decision remain open.
7. **Pilot readiness — IN PROGRESS**: pilot onboarding and charter remain separate work; do not invite external users before release gates pass.
8. **Advanced OS capabilities — PARALLEL**: BIM viewer/code and fixtures may continue; BIM persistence remains blocked pending isolated Development. Other advanced modules remain sequenced behind core pilot value.

## Next execution order

1. Prepare and run the local Supabase migration/fixture workflow without connecting it to BuildFlow Main.
2. Run VEA using a founder-controlled signed-in session and capture a real response plus the relevant logs.
3. Select one integration with available credentials and complete its authenticated connection/test; leave all others as clearly marked not connected.
4. Record role/tenant/client allowed-and-denied browser tests on the accepted Preview.
5. Produce protected database and Storage backups and rehearse restoration only in an isolated Development target.
6. Complete commercial entitlement decisions only after the founder approves the final tier/pricing matrix.
7. Reassess the three release gates; keep PR #42 Draft until the required evidence is complete.

## Non-negotiable boundaries

- No Production migration, deployment or restore.
- No PR merge.
- No pausing or deleting InsurAssist or BuildFlow Main to free a Supabase slot.
- No paid Supabase upgrade, branch, provider subscription or other recurring charge without a separate cost decision.
- No client-sharing enablement before authenticated allowed/denied tests.
- No claim that VEA, BIM persistence, or external provider integrations are fully operational until verified.


## Release promotion topology — verified after founder's release instruction

- Repository default branch is `main`.
- PR #42 is based on `feature/buildflow-bim-viewer`, not `main`. Merging PR #42 would update that feature branch; it would not release the candidate to the production branch.
- PR #40 is based on `feature/buildflow-bim-mvp-foundation`; PR #39 is based on `security/edge-function-authorization-hardening`. These are a stacked chain, not direct release PRs to `main`.
- GitHub compare reports `main...integration/unified-market-mvp-preview` as diverged: the candidate is 705 commits ahead and 9 commits behind the current main merge base. The security branch is also diverged from main (541 ahead, 9 behind). This is a material branch-reconciliation requirement, not a safe fast-forward.
- Therefore no PR was merged. The next source-control step is to reconcile the candidate against the current `main` head in a dedicated release branch/PR, resolve and test conflicts, and verify the resulting diff before any merge. Do not simply retarget or merge PR #42 into `main`.
- The available execution container has Git and Node.js but no Docker, Supabase CLI, or PostgreSQL client, and outbound GitHub DNS is unavailable. A local Supabase stack cannot be started or migrated in this execution environment. The local CLI/Docker route remains the correct no-cost path when run from a developer machine or CI runner with Docker and the CLI available.
- Latest documentation-only candidate commit `763e9b34dec2a37cc9dead46efb39f1c198b6863` has a READY Vercel Preview deployment (`dpl_56Wiw4TjtgJ4hoovNEcj7jT8Nms5`). The GitHub workflow lookup returned no run for this docs-only push; this does not replace the earlier successful application-code CI run #466.

## Release instruction disposition

The founder has asked to proceed with PR merge, Production migration and Production deployment. These are authorised as intended outcomes, but the present technical gates do not yet permit safe execution:

1. **PR merge:** blocked until the 9-commit main divergence is reconciled and the resulting main-targeted PR passes required CI/review. PR #42's current base is not main.
2. **Production migration:** blocked until a real isolated Development database is available, the BIM migration is generated from the CLI, schema and RLS/storage tests pass, and a protected backup plus recovery rehearsal is evidenced. No BIM migration is applied to BuildFlow Main.
3. **Production deployment:** blocked until a tested main-targeted release candidate, role/tenant/client UAT, VEA runtime acceptance, integration proof and recovery gate are complete. The READY Preview deployment is not a Production release.

These are sequencing and safety blockers, not a request for another approval. Continue the no-cost reconciliation and test preparation; do not bypass the blockers.


## Follow-up verification — 16 December 2026

- Documentation update commit `78ca5185e86e660990688004a460db0248867a29` produced Vercel Preview deployment `dpl_FhW2UEN3qYqs1HFYWLCgzW7P7Ni4`, state **READY**. Its build log shows `npm ci`, `npm run lint`, and `npm run typecheck` completed and the deployment reached READY. This is still a Preview deployment, not Production.
- The GitHub workflow lookup returned no run for this documentation-only commit; the Vercel deployment status is successful. The earlier application-code CI run #466 remains the latest confirmed full GitHub validation run for application code.
- GitHub now reports PR #42 as `mergeable: false`; keep it unmerged and Draft while the main-branch divergence is reconciled.
- Vercel Production deployment history shows the two newest Production-target attempts on `main` were **CANCELED**. The most recent READY Production deployment in the returned history is older, on commit `1a1e2e87033ffceea1b9b21846055ab3caa0289f`. Do not assume the accepted Preview is serving Production or that the current Production alias is on the unified MVP candidate.
- Supabase Security Advisor remains unchanged: leaked-password protection disabled (warning), and two informational private-schema RLS-without-policy findings. Supabase Health Advisor returned no issues.


## Current execution verification — 16 December 2026, 12:18 CAT

- Current PR #42 head is `46dc066415439ab163d5f54e625acfd744497a20`; PR remains **OPEN / DRAFT / UNMERGED** and GitHub currently reports `mergeable: true`. Its base remains `feature/buildflow-bim-viewer`, not `main`.
- GitHub Actions PR run #471 completed successfully for this exact head. Both jobs passed: dependency security audit (including moderate-and-above audit) and validation (BIM-to-BOQ safety, BIM-to-schedule safety, changed Edge Function typecheck, lint, TypeScript and production build).
- The latest Vercel Preview is **READY** at https://construction-o4rbypl3y-aemakazhe-9121s-projects.vercel.app (deployment `dpl_FQx7oimojKCP5nFQHzrjvvYDgB58`), built from the same `46dc066` head. This is Preview acceptance evidence only.
- BuildFlow Main remains `ACTIVE_HEALTHY`. Its current migration ledger has no BIM migration; the existing `tishande-platform-dev` remains inactive and the Development branch list remains empty. No database or storage changes were made.
- Supabase warning-level issue remains leaked-password protection disabled. No warning-level performance or health findings were returned; security/performance/health checks reported complete. The earlier two informational private-schema findings are not grounds for broadening access policies.
- The latest returned Production deployment history still shows the most recent READY BuildFlow Production deployment on the older `main` commit `1a1e2e87033ffceea1b9b21846055ab3caa0289f`; two newer Production-target attempts were canceled. No Production action was taken.
- Outstanding release acceptance remains: authenticated internal/external role and tenant UAT; connected end-to-end construction workflows; founder-controlled authenticated VEA runtime test; real IFC/BCF fixture/browser acceptance; protected database and Storage backup plus isolated restore rehearsal; final security and entitlement decisions.
- Execution constraints remain unchanged: no PR merge, Production deployment/migration/restore, paid upgrade/branch/provider subscription, or client-sharing activation without separate approval. Do not pause/delete BuildFlow Main or InsurAssist. Keep n8n deferred.


## Continued execution update — 16 December 2026

### Governing checkpoint alignment
- The adopted product doctrine explicitly supersedes conflicting checkpoint wording in older engineering notes. The exact eight-checkpoint sequence is now aligned across the doctrine, roadmap and master completion register:
  1. Application foundation, security and environments.
  2. Core construction modules and operational capabilities.
  3. Integrated construction workflows and project control.
  4. Organisations, onboarding and commercial operations.
  5. Integrations, VEA and construction intelligence.
  6. Digital construction, BIM and advanced field operations.
  7. Comprehensive QA, release readiness and operational reliability.
  8. Controlled pilot, market validation and expansion.
- The roadmap and master completion register were updated to remove the earlier numbering conflict. BIM is Checkpoint 6; organisation onboarding and commercial operations are Checkpoint 4. The three-stage strategy document already follows this adopted sequence.

### Current source-control and Preview state
- PR #42 remains OPEN / DRAFT / UNMERGED; current head `7515d49faf16614f66faa05b9c28d0c018efeac0`; base remains `feature/buildflow-bim-viewer`.
- Current compare of `main` (`ba4f61795e5e568d07c59cb388603c6604975fc2`) to `integration/unified-market-mvp-preview` is DIVERGED: 715 commits ahead, 9 behind; merge base `1120d44a7f868b0b64d4fd0acabc67c524245b19`. This is not safe for a direct merge or retarget.
- Vercel deployment for the roadmap alignment commit `b71b360bf6ebf1b4b8d5c69bc9283d08f117f07d` is READY at https://construction-93u73rvcr-aemakazhe-9121s-projects.vercel.app.
- The next deployment for the master-register alignment commit `7515d49faf16614f66faa05b9c28d0c018efeac0` was BUILDING at the time of the check. The preceding Preview remains READY.
- No new application-code CI run was triggered by these documentation-only changes. The last confirmed application-code validation remains PR CI run #471 on the preceding application candidate head.

### Current Supabase operational evidence
- BuildFlow Main remains ACTIVE_HEALTHY. The hosted Development branch list is empty; `tishande-platform-dev` remains INACTIVE. No project or branch was created, paused, deleted or upgraded.
- Live migration ledger includes the existing core, construction workflow, finance, RBAC, document, inventory, integration and client portal migrations through `20261209122504_harden_client_portal_rpc_execution`. It does not include a BIM migration.
- `vea-chat` is ACTIVE version 22 and `vea-context` ACTIVE version 4; both require JWT verification.
- Read-only log aggregation for the last 24 hours found no requests to either VEA function. Recent Edge Function activity returned in the query was for `integration-manager`, not VEA. This does not constitute VEA runtime acceptance; a founder-controlled signed-in test remains necessary.
- Live counts: `organization_integrations = 0`, `private.organization_integration_secrets = 0`, `client_project_shares = 1`, and zero rows have document or financial client-sharing flags enabled.
- Security findings remain: leaked-password protection disabled (warning); two informational RLS-without-policy findings on private OAuth state and integration secret tables. Do not add broad policies to private tables merely to silence the informational notices.
- The Supabase query found informational performance lint findings including unindexed foreign keys. No bulk index migration is proposed without query/workload evidence and an isolated Development test.

### Work completed in this continuation
- Corrected the roadmap's eight checkpoint headings and moved BIM's detailed workstream to Checkpoint 6, adding the organisation/onboarding/commercial scope at Checkpoint 4.
- Corrected the master completion register to use the adopted exact eight checkpoint names and updated Checkpoint 4 and 6 status summaries.
- Kept the three-stage strategy, Miniature Construction OS principle, parallel-cum-sequential execution, n8n deferral and release safety boundaries intact.

### Remaining execution priorities
1. Continue safe Git source reconciliation research and prepare a main-targeted release candidate without merging or retargeting PR #42.
2. Prepare/complete automated and controlled authenticated UAT for the Checkpoints 2–3 workflows.
3. Obtain founder-controlled VEA runtime acceptance; do not fabricate a successful runtime test from static inspection or absence of errors.
4. Keep BIM schema/persistence gated on an isolated Development database and verified RLS/storage tests.
5. Select one provider integration only when the user supplies credentials through the provider's secure setup; no integration is currently configured.
6. Complete backup/restore evidence, role/client denial tests, entitlement lifecycle and release-gate records.
7. Continue market discovery. No customer interviews or competitor hands-on demonstrations are claimed complete by the desk research and interview guide alone.

### Safety boundary
No PR merge, Production deployment, Production migration/restore, client-sharing enablement, paid upgrade, new hosted Development branch/project or provider subscription was performed.


## Checkpoint 4 and BIM performance continuation — 16 December 2026

### Commercial and organisation onboarding findings
- Corrected `docs/BUILDFLOW_COMMERCIAL_READINESS_SUBSCRIPTIONS_ENTITLEMENTS.md`: the US$19 / US$49 / US$119 / Enterprise-custom figures and tier quotas are explicitly provisional research hypotheses, not final approved prices or locked allocations. They must not be hard-coded, published as final or represented as enforced before founder approval.
- Live schema inspection found no plan-catalogue, subscription or entitlement tables in BuildFlow Main. Subscription lifecycle and server-side plan enforcement are not implemented.
- Current `Settings.tsx` contains organisation role/permission management, project access management, security audit history and integration settings. It does not currently provide organisation-profile editing or an invitation/onboarding workflow.
- The live `organizations` table has a member SELECT policy but no direct INSERT/UPDATE policy. No organisation-profile write path should be added by direct client update; a reviewed, permission-checked server-side RPC and audit trail are needed.
- Current `organization_members`, `client_portal_access`, `organizations`, `profiles` and `roles` tables exist. External client access is a distinct account type in AuthContext. One client-share record exists; document and financial sharing remain disabled.
- Checkpoint 4 is therefore IN PROGRESS. Next implementation design should cover organisation profile setup, controlled invitations/member lifecycle, external client onboarding, manual subscription provisioning and audited entitlement foundations. Do not add a partial UI that calls a missing RPC or weaken RLS to make the UI work.

### BIM bundle performance improvement
- The initial build showed a single `BIMModelViewer` bundle of approximately 5.25 MB (gzip approximately 864 KB).
- Added Vite 8/Rolldown `output.codeSplitting.groups` in `vite.config.ts` to isolate IFC, That Open fragments/components, Three.js, React and remaining vendor dependencies while keeping the BIM workspace lazy-loaded.
- GitHub Actions CI run #479 completed **SUCCESS** on commit `e7ec7d8011268d1fbca9920e09476f08fcdcf7c6`: dependency security audit, BIM-to-BOQ safety, BIM-to-schedule safety, changed Edge Function Deno typecheck, lint, TypeScript and production build all passed.
- Vercel Preview for `e7ec7d8` is **READY** at https://construction-5pgnlwlhc-aemakazhe-9121s-projects.vercel.app.
- New build output separates the viewer code (about 7 KB) from `ifc-web-ifc` (3.66 MB; gzip 431 KB), `bim-fragments` (1.14 MB; gzip 301 KB), `bim-components` (453 KB; gzip 135 KB), React/vendor chunks, and a 1.31 MB IFC worker asset. This materially reduces the viewer entry chunk and improves independent caching; it does **not** reduce the total IFC engine payload when the BIM viewer is opened. The heavy engine remains lazy-loaded and is not part of the initial app entry.
- The Vercel build no longer emits the previous single 5.25 MB viewer chunk; it still warns that the separate IFC and fragments vendor chunks exceed 500 KB. Treat this as a documented BIM-route performance limitation, not a claim that total BIM download size has been eliminated.

### Latest branch and pricing update
- Commercial assumptions were corrected in commit `cd4028427ad4a64ee6c2af7bdef72fdeaae50a7f`.
- PR #42 current head after the commercial documentation correction: `cd4028427ad4a64ee6c2af7bdef72fdeaae50a7f`; PR remains Draft, unmerged, and based on `feature/buildflow-bim-viewer`.
- No organisation/subscription schema, RLS policy, Edge Function, or Production setting was changed in this continuation.


## Latest continuation checkpoint — 16 December 2026

- PR #42 head is now `68a8d51f78725db00d0f4d7fddb41b121a1fe62f`; it remains OPEN / DRAFT / UNMERGED, based on `feature/buildflow-bim-viewer`. GitHub currently reports `mergeable: false`.
- The `main` vs candidate comparison is DIVERGED: 721 commits ahead and 9 behind; main head remains `ba4f61795e5e568d07c59cb388603c6604975fc2`. No direct merge or retarget is safe.
- Vite/Rolldown performance commit `e7ec7d8` passed CI run #479 and its Preview is READY at https://construction-5pgnlwlhc-aemakazhe-9121s-projects.vercel.app. The separate IFC and fragments chunks remain large but are lazy-loaded with the BIM route.
- Commercial pricing/quotas are now explicitly marked provisional in the commercial planning document. Preview for that documentation commit `cd402842` is READY at https://construction-8xd198cnt-aemakazhe-9121s-projects.vercel.app.
- The latest roadmap, master-register and evidence documentation commits have new Vercel deployments queued/building; do not call the newest docs Preview READY until deployment status confirms it.
- The current checkpoint 4 review is targeted to organisation/onboarding/commercial workflow, not a repeat foundation audit. It found no organisation profile editor or invitation workflow in Settings and no subscription/plan/entitlement tables in BuildFlow Main.
- No Production, database schema, Edge Function, external sharing or billing configuration was changed.
