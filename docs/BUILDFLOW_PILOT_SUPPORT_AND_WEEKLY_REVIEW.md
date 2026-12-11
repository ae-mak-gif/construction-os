# BuildFlow Pilot Support and Weekly Review Process

**Status:** Pilot preparation draft  
**Activation:** Start the process during controlled onboarding; external pilot launch remains gated by Checkpoint 7.

## 1. Operating model

Each pilot organisation must nominate:
- Executive sponsor: resolves priority and adoption decisions.
- Pilot administrator: manages users and first-line coordination.
- Project lead: confirms whether workflows match construction operations.
- Site representative: reports field usability and connectivity issues.
- Finance representative: validates financial workflow and reporting.
- BuildFlow support owner: coordinates triage, product response and communication.

One named BuildFlow contact should own each reported issue from receipt through closure. Do not promise a response time until support capacity and operating hours are agreed with the pilot cohort.

## 2. Support channels and minimum report format

Use the agreed direct support channel (for example, a designated email address or private support group). Do not publish credentials or sensitive records in group messages.

Every report should include:
1. Organisation and project reference (avoid unnecessary personal details).
2. Date/time and time zone.
3. User role, not password or login token.
4. Page/module and action attempted.
5. What the user expected and what happened.
6. Reproduction steps and frequency.
7. Screenshot or screen recording with confidential data redacted.
8. Whether work is blocked and any safe workaround.
9. Related UAT test or defect ID, if known.

Support staff must not ask users to send passwords, one-time codes, API keys, provider tokens, bank details or full identity documents through chat.

## 3. Severity and escalation

| Level | Examples | Handling |
|---|---|---|
| Critical / P0 | Suspected cross-tenant access, confidential data exposure, unauthorised action, data loss/corruption, active security incident | Stop affected workflow, preserve evidence, notify release/security owner immediately, contain access; no workaround that weakens security |
| High / P1 | Core workflow unavailable, approvals stuck, material financial/project figures incorrect | Escalate to product owner promptly; record business impact and affected users |
| Medium / P2 | Workaround exists but important task is degraded; recurring mobile/upload/report issue | Add to weekly triage; assign owner and target |
| Low / P3 | Cosmetic issue, wording, minor usability improvement | Backlog and review for next iteration |

These are severity classifications, not guaranteed service-level response times. The pilot sponsor and BuildFlow owner must agree support hours and contact availability before launch.

## 4. Weekly review agenda (45–60 minutes)

1. **Adoption and activity (5–10 min):** active users by role, projects updated, core workflows used.
2. **Project delivery fit (10 min):** programme/progress, site diaries, procurement and finance workflows.
3. **Support and defects (10–15 min):** new issues by severity, ageing, recurring causes, retests and workarounds.
4. **Data quality and trust (5–10 min):** missing updates, reconciliation gaps, inaccurate or confusing reports.
5. **VEA and integrations (5 min):** grounded usefulness, failure cases, provider readiness; do not expand integrations without an accepted use case.
6. **Decisions and actions (5–10 min):** owner, due date, acceptance criteria and whether issue blocks pilot.

## 5. Weekly scorecard

Track a baseline before or at onboarding, then compare weekly:
- Percentage of expected site diaries submitted by the agreed cut-off.
- Median time from site activity to recorded progress update.
- Percentage of purchase requests with traceable BOQ/budget reference and approval history.
- Percentage of receipts reconciled to approved orders.
- Invoice/payment summary reconciliation exceptions.
- Number of overdue approvals and median approval turnaround.
- Active users by role and repeat weekly use.
- Number of P0/P1/P2/P3 defects opened and closed; age of oldest open P1/P2.
- Client information access incidents (target: zero).
- VEA answer usefulness rating plus factual correction count.
- User-reported time saved or administrative burden, captured with a consistent question.

Do not set arbitrary numerical targets before the pilot baseline is known. Agree targets with the sponsor after the first baseline week.

## 6. Weekly decision log

| Week/date | Organisation/project | Observation | Decision | Action owner | Due date | Status |
|---|---|---|---|---|---|---|
| Template | — | — | — | — | — | Open |

Decision categories: continue as planned; fix before next cycle; provide training; change configuration; defer feature request; pause affected workflow; stop pilot for safety/security.

## 7. Pilot issue and feedback handling

- Separate defects from training questions, configuration requests and product enhancements.
- Reproduce defects in a controlled environment where possible.
- Prioritise by user impact, security/data risk and frequency, not by seniority of requester alone.
- Link each product defect to the UAT defect register.
- Communicate status and workaround to affected users.
- Confirm the user can complete the workflow after the fix.
- Close feedback only when the reporter or nominated pilot lead confirms resolution, or the product owner records a justified closure reason.

## 8. Pilot pause and exit conditions

Pause the affected workflow immediately for suspected data leakage, incorrect financial records that could cause a real payment/commitment, loss of critical project records, or unsafe reliance on an incorrect system output. Escalate to the sponsor and BuildFlow owner.

At pilot end, review outcomes against the baseline, unresolved defects, user adoption, data export needs and sponsor decision. Obtain explicit approval before expanding to additional organisations or enabling higher-risk integrations.
