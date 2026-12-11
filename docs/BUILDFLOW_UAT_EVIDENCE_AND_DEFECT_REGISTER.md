# BuildFlow UAT Evidence and Defect Register

**Status:** Working test template; execution evidence must be entered by an authenticated tester.  
**Purpose:** One evidence trail for Checkpoint 7 acceptance and Checkpoint 8 pilot readiness.

## 1. Rules for recording evidence

- A feature being present in the interface is not proof that its workflow passes.
- A CI pass or HTTP 200 is not proof of authenticated end-to-end acceptance.
- Every test records environment, build/commit, tester, date/time, role, organisation/project context, preconditions, steps, expected result, actual result and evidence reference.
- Use synthetic or controlled pilot test data. Never include passwords, access tokens, bank details or unnecessary personal information in screenshots.
- Record both positive and negative permission tests.
- A defect remains open until a retest passes and the evidence is linked.
- Do not change production data or enable client sharing as part of exploratory testing.

## 2. Test outcome definitions

| Outcome | Meaning |
|---|---|
| Not run | No execution evidence yet |
| Pass | Expected result observed and evidence captured |
| Fail | Actual result differs from expected result |
| Blocked | Cannot execute because a named dependency is unavailable |
| Not applicable | Approved reason explains why the test does not apply |

## 3. Severity and release impact

| Severity | Definition | Response |
|---|---|---|
| P0 — Critical | Cross-tenant exposure, unauthorised financial/document access, data corruption/loss, security compromise, or inability to use the core product | Stop affected testing/release; immediate triage |
| P1 — High | Core workflow cannot be completed; material financial/project records wrong; approval or access boundary fails | Must fix and retest before pilot release |
| P2 — Medium | Important workflow degraded with a safe workaround; reporting or usability defect with material operational impact | Fix before pilot where practical; otherwise document owner and workaround |
| P3 — Low | Cosmetic, minor wording or low-impact usability issue | Schedule after pilot or bundle into maintenance |

A severity label is not automatically a release decision. The release owner records accept/reject rationale and any approved workaround.

## 4. UAT evidence register

Copy one row per test execution. The initial rows below are planned tests, not claimed results.

| Test ID | Area / scenario | Role | Expected result / acceptance criterion | Outcome | Evidence ref | Defect ID |
|---|---|---|---|---|---|---|
| UAT-ORG-01 | Organisation selection and isolation | Org Admin | User sees only authorised organisation context | Not run | — | — |
| UAT-ORG-02 | User invitation and role assignment | Org Admin | Correct user/role; no unintended privilege | Not run | — | — |
| UAT-PROJ-01 | Project list and project access | PM | Only assigned/authorised projects visible | Not run | — | — |
| UAT-PROJ-02 | Task, milestone and progress update | PM | Update persists and is reflected accurately | Not run | — | — |
| UAT-SITE-01 | Daily site diary create/edit/retrieve | Site Manager | Diary persists with correct project/date/author | Not run | — | — |
| UAT-SITE-02 | Site evidence and attachment | Site Manager | Permitted attachment stored and retrievable by authorised users | Not run | — | — |
| UAT-BOQ-01 | BOQ item and estimate calculation | PM / Finance | Quantity × rate and totals are correct; changes traceable | Not run | — | — |
| UAT-PROC-01 | Purchase request approval path | PM / Finance | Draft, submitted, approved/rejected states remain distinct | Not run | — | — |
| UAT-PROC-02 | Receipt against order | Site / Store role | Partial/final receipt quantities and outstanding balance reconcile | Not run | — | — |
| UAT-FIN-01 | Invoice and received-payment summary | Finance | Invoice/payment totals and outstanding balance reconcile to records | Not run | — | — |
| UAT-VAR-01 | Variation assessment and approval | PM / Finance | Status, approval and cost/programme impact traceable | Not run | — | — |
| UAT-REG-01 | Risk, quality and safety registers | PM / Site | Create, assign, update and close with history | Not run | — | — |
| UAT-VEA-01 | Projects specialist grounded response | Authorised user | Answer reflects accessible source records and identifies missing data | Not run | — | — |
| UAT-VEA-02 | Finance specialist access boundary | Finance / restricted role | No unauthorised financial data; no invented figures | Not run | — | — |
| UAT-VEA-03 | Operations specialist and read-only boundary | Authorised user | Accurate operational summary; no unauthorised write/action | Not run | — | — |
| UAT-CLIENT-01 | Client access with both shares OFF | External Client | No document or financial summary access | Not run | — | — |
| UAT-CLIENT-02 | Approved shared document only | External Client | Only approved, individually released document can be downloaded | Not run | — | — |
| UAT-CLIENT-03 | Financial share whitelist | External Client | Only issued invoice and received-payment summary visible | Not run | — | — |
| UAT-CLIENT-04 | Client negative-access tests | External Client | Internal costs, payroll, margins, supplier costs and unshared projects denied | Not run | — | — |
| UAT-SEC-01 | Cross-organisation direct URL/API attempt | Restricted user | Access denied server-side, not merely hidden in UI | Not run | — | — |
| UAT-REC-01 | Backup restore/recovery drill | Admin / operator | Restore completed and data integrity verified against recorded checks | Not run | — | — |
| UAT-MOB-01 | Site Manager mobile workflow | Site Manager | Core diary/progress task completes on supported mobile browser | Not run | — | — |

Add tests where actual pilot workflows require them. Keep test data and evidence references in the controlled project workspace, not in public screenshots.

## 5. Defect register

| Defect ID | Test ID | Summary | Severity | Environment/build | Reproduction steps | Expected vs actual | Owner | Status | Retest evidence | Release decision |
|---|---|---|---|---|---|---|---|---|---|---|
| DEF-001 | — | Template row — replace when a defect is found | P2 | — | — | — | — | Open | — | Pending |

Defect status values: Open → Triaged → In progress → Ready for retest → Verified fixed → Closed. Use Deferred only with a named owner, workaround, target milestone and release-owner acceptance.

## 6. Evidence naming convention

Use: `BF-UAT-[TEST-ID]-[YYYYMMDD]-[ENV]-[ROLE]-[sequence]`

Example: `BF-UAT-UAT-SITE-01-20261210-PREVIEW-SITE-MGR-01`

Evidence should show enough context to reproduce the test, but redact names, email addresses, financial identifiers and confidential project data unless strictly necessary in a restricted evidence store.

## 7. Exit criteria

Checkpoint 7 UAT is ready for release-owner review only when:
- All critical and high-priority test cases have a recorded outcome.
- All P0 and P1 defects are closed and retested.
- No unresolved cross-tenant or client-sharing access defect remains.
- Core project, site, BOQ/procurement and finance paths reconcile end to end.
- VEA tests confirm grounded, read-only behaviour.
- Backup restore evidence is recorded.
- Remaining P2/P3 defects have owners, workarounds and explicit acceptance decisions.
- The release acceptance record links to the exact commit, deployment and evidence set.

**Current baseline:** all test rows are templates marked Not run. No authenticated UAT pass is asserted by this document.
