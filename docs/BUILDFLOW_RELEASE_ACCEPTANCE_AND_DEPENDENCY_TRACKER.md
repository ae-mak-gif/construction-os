# BuildFlow Release Acceptance and Dependency Tracker

**Status:** Release-control template; no production release approval is implied.  
**Current delivery focus:** Checkpoint 7 — MVP integration and release readiness.

## 1. Release-control principles

- A pull request being open, CI passing, a preview returning HTTP 200 or a feature appearing in the UI is not, by itself, release acceptance.
- Preserve the dependency order of stacked pull requests. Do not merge a child PR independently of its parent.
- Do not merge, deploy to Production, apply a live migration or change Production configuration without the separate required release-owner approval.
- The approved client portal migrations are additive and already applied to BuildFlow Main; keep repository migration history aligned with those exact migration versions.
- Client document and financial sharing remain OFF until authenticated positive and negative access tests pass.
- Record the exact commit, CI run, deployment ID/URL, migration state and UAT evidence set for every candidate.

## 2. Dependency sequence

The current known PR stack is:

`#1 → #3 → #4 → #5 → #8 → #15 → #19 → #35 → #36`

- PR #35 is the integration candidate and absorbs parallel feature work.
- PR #36 is stacked on PR #35 and contains approved client portal sharing work.
- PR #18 is a separate CRM validation branch whose relevant CRM changes were reported as already included in PR #35; do not merge it independently. Close as superseded only after verifying there is no unique required content.
- Re-check current GitHub PR state and branch ancestry immediately before any merge. This document records the known dependency model, not a live GitHub status snapshot.

## 3. Release dependency register

| ID | Dependency / gate | Required evidence | Blocks | Status at baseline |
|---|---|---|---|---|
| REL-01 | PR stack and source reconciliation | PR ancestry, unique-content review, no accidental duplicate merge | Candidate assembly | Validate |
| REL-02 | CI quality gates | Latest head commit has passing audit/lint/typecheck/build and required tests | Candidate acceptance | Validate |
| REL-03 | Migration history alignment | Repo migration filenames/content match Main history; no unreviewed drift | Deployment | Validate |
| REL-04 | Authenticated core UAT | Evidence register passes critical organisation/project/site/BOQ/procurement/finance workflows | Pilot | Not run |
| REL-05 | Client access boundary | Positive and negative document/financial/client access tests; both switches initially OFF | External client access | Not run |
| REL-06 | VEA acceptance | Authenticated Projects/Finance/Operations smoke tests; grounded and read-only | Pilot reliance on VEA | Not run |
| REL-07 | Backup and restore | Successful restore drill and integrity checks | Release readiness | Not run |
| REL-08 | Security warning decision | Leaked-password-protection warning resolved or formally accepted with rationale and risk owner | Broader external access | Open decision |
| REL-09 | Release-owner approval | Explicit approval for exact PR set, commit and Production action | Merge/deploy | Pending |
| REL-10 | Production verification | Intended commit deployed; smoke tests, logs and critical workflows verified | Release closure | Not run |
| REL-11 | Pilot operational readiness | Onboarding, support contact, escalation, success measures and pilot sponsor | Pilot start | In preparation |

## 4. Acceptance gates

### Gate A — Candidate integrity
- Confirm exact PR dependency order and base/head branches.
- Confirm all intended feature commits are present once.
- Confirm superseded branches contain no unique changes before closing.
- Confirm no unrelated changes or environment-specific secrets are included.
- Confirm latest commit CI is green.

### Gate B — Workflow and security acceptance
- Complete critical authenticated UAT cases.
- Verify organisation isolation server-side.
- Verify role boundaries and external-client negative cases.
- Verify document release is limited to approved, individually shared documents.
- Verify financial client view contains only the approved invoice/payment whitelist.
- Verify VEA is grounded, read-only and respects caller permissions.
- Resolve or formally accept security warnings.

### Gate C — Recovery and operational readiness
- Complete and record backup restore test.
- Confirm support escalation and issue ownership.
- Confirm pilot admin/user onboarding material.
- Confirm monitoring and error visibility for critical workflows.
- Confirm migration rollback/forward recovery plan appropriate to the change.

### Gate D — Controlled release
- Obtain explicit release-owner approval for the exact candidate and Production action.
- Merge in dependency order, not by convenience.
- Deploy once through the agreed pipeline.
- Verify deployed commit and environment.
- Run production smoke tests with safe accounts and records.
- Confirm no unexpected writes, permission regressions or error spikes.
- Record release outcome and rollback/containment decision.

## 5. Release acceptance record

Complete this for each release candidate:

| Field | Value |
|---|---|
| Release/candidate name | — |
| Date and owner | — |
| Repository / branch | ae-mak-gif/construction-os / — |
| PR set in dependency order | — |
| Candidate commit SHA | — |
| CI run(s) and result | — |
| Preview deployment ID / URL | — |
| Production deployment ID / URL | — |
| Migration versions and verification | — |
| UAT evidence register reference | — |
| Open defects and accepted exceptions | — |
| Restore drill evidence | — |
| Security decision / risk owner | — |
| Release approval reference | — |
| Production smoke-test result | — |
| Final decision | Not accepted / Accepted with conditions / Accepted |

## 6. Rollback and containment

For an application-only regression, use the approved Vercel rollback/redeployment procedure and verify the resulting commit. For database changes, do not assume that rolling back application code reverses data or schema changes. Use a migration-specific forward-fix or a tested recovery procedure; preserve evidence and avoid destructive reversal without explicit approval.

For access-control incidents, disable the affected sharing/provider workflow, preserve audit evidence, notify the security/release owner and verify access is contained before resuming.

## 7. Current release posture

PRs #35 and #36 were previously recorded as Draft/unmerged. Their current state and latest CI/deployment status must be refreshed before release action. The latest recorded feature Preview was not proof of authenticated UAT. No Production merge or deployment is authorised by this document.
