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
