# BuildFlow Commercial Model: Provisional Pricing and Entitlement Hypotheses

**Status:** Working commercial hypotheses only. Tier prices and allocations are not final, are not locked, and require founder approval after customer discovery and pilot validation.  
**Scope:** Initial launch pricing, plan packaging, quotas, pilot policy and subscription lifecycle.  
**Implementation boundary:** These are commercial decisions and requirements. They are **not yet enforced** in application code. Do not advertise a quota or feature restriction as technically enforced until server-side checks and lifecycle tests pass.

## 1. Commercial direction

BuildFlow will launch with a simple organisation-based subscription model for construction businesses in Zimbabwe, with room to serve Southern Africa and wider markets.

Decisions:
- One subscription belongs to an organisation, not an individual user.
- USD is the initial reference and display currency.
- Use three published self-service tiers plus a negotiated Enterprise tier.
- Charge monthly initially. Offer annual prepayment at the equivalent of 10 months once billing operations are proven.
- Do not launch a permanent free tier. Use a controlled, time-limited pilot instead.
- Do not launch paid add-ons or usage-based overage billing in the MVP.
- Manually provision pilot and initial paid subscriptions. Automated recurring billing is a later workstream.
- Keep one BuildFlow Main multi-tenant database. Do not create a separate database for each customer.
- Pricing and quotas are unapproved working hypotheses. Validate them against customer discovery, actual pilot usage, support effort, willingness to pay and delivery costs after the first 2–3 pilot organisations; obtain explicit founder approval before publishing or implementing them.

## 2. Provisional plan and pricing hypotheses

All prices are per organisation per month, not per user.

| Plan | Monthly price | Intended customer | Active projects | Internal users | External client accounts | Storage | VEA requests / month |
|---|---:|---|---:|---:|---:|---:|---:|
| Starter | **US$19** | Small contractor or small team managing a limited number of jobs | 2 | 5 | 3 | 5 GB | 50 |
| Professional | **US$49** | Growing contractor needing commercial and operational controls | 5 | 15 | 10 | 25 GB | 250 |
| Business | **US$119** | Established contractor managing several concurrent projects and a wider team | 15 | 40 | 30 | 100 GB | 1,000 |
| Enterprise | **Custom quote** | Larger, multi-entity or specialised organisations | Negotiated | Negotiated | Negotiated | Negotiated | Negotiated |

The figures below are discussion anchors for customer discovery, not approved final list prices. They may change materially after interviews, competitor demonstrations, pilot usage, willingness-to-pay research and cost-to-serve analysis. Do not publish them as final prices, hard-code them into subscription logic, configure billing against them or promise these quotas until the founder explicitly approves a final commercial matrix. Enterprise pricing requires a scoped proposal and written agreement; do not invent an Enterprise price in the product UI.

### 2.1 Feature packaging

| Capability | Starter | Professional | Business | Enterprise |
|---|---|---|---|---|
| Organisation, project and team management | Included | Included | Included | Included |
| Tasks, programme tracking and progress updates | Core | Expanded | Expanded | Negotiated |
| Site Diary and site reporting | Core | Expanded | Expanded | Negotiated |
| Document register and storage | Included, quota applies | Included, quota applies | Included, quota applies | Negotiated |
| Basic project dashboard | Included | Included | Included | Included |
| BOQ and estimating | Not included | Included | Included | Included / negotiated |
| Procurement and purchase requests | Not included | Included | Included | Included / negotiated |
| Finance and invoice/payment visibility | Basic project-level visibility only | Included | Included | Included / negotiated |
| Approvals and management reporting | Basic task/project workflow | Standard approvals and project reports | Advanced approvals and portfolio reporting | Advanced / negotiated |
| Client portal | Read-only, limited to plan allowance and project-level sharing controls | Read-only, expanded allowance | Read-only, expanded allowance | Negotiated |
| VEA | 50 requests/month | 250 requests/month | 1,000 requests/month | Negotiated |
| Advanced portfolio reporting | Not included | Standard reports | Included | Negotiated |
| Integrations | Only integrations explicitly marked available and supported | Same; expanded access only as released | Same; expanded access only as released | Scoped |

**Packaging guardrail:** This table defines the intended commercial packaging, not a statement that every listed module is complete, production-ready or currently gated by subscription. Existing role permissions and module availability still apply. Features must not be sold as operational until their corresponding workflow passes acceptance testing.

## 3. Quota definitions and enforcement behaviour

### 3.1 Active projects
- Count projects in an active operational status against the organisation's plan limit.
- Archived or formally closed projects do not count while they remain archived/closed and read-only.
- Reactivating an archived project consumes an active-project slot.
- A project must not be silently archived, deleted or made inaccessible to bring an organisation under its limit.
- When at the limit, block creation/reactivation of another active project and explain the upgrade or archive route. Existing projects remain accessible subject to normal role permissions.

### 3.2 Internal users
- Count active internal organisation members with access to the organisation.
- Pending invitations do not count until accepted; deactivated members do not count.
- Organisation Admin, Project Manager, Finance User and Site Manager are internal roles and count.
- Platform support/service identities do not count as customer seats, but must remain separately controlled and audited.
- External client accounts are not internal seats; they use the separate external-client allowance.
- At the limit, prevent adding/reactivating another internal member. Never remove an existing member automatically.

### 3.3 External client accounts
- Count distinct active external client identities granted access to at least one project in the organisation.
- An external client with access to multiple projects counts once for that organisation.
- External users must not become internal organisation members merely to access the client portal.
- External client access remains subject to per-project sharing switches, individual document release status and the restricted client-finance data scope.
- At the limit, prevent adding another external client identity; do not revoke existing access automatically.

### 3.4 Storage
- Count the actual stored bytes attributable to the organisation, including uploaded documents and attachments in BuildFlow-managed storage.
- Display usage in GB and warn the Organisation Admin at 80% and 100%.
- At the limit, block new uploads until space is freed or the organisation upgrades. Existing files remain readable and downloadable according to permissions.
- Do not delete, compress destructively or silently move customer files to enforce a quota.
- Exclude temporary processing artefacts only where they are reliably identified and automatically cleaned up.

### 3.5 VEA requests
- One VEA request is one user-submitted request that receives a completed response from the VEA service.
- Failed requests that return no completed response do not consume quota.
- A retry of the same request due to a system/provider failure must not be double-counted. Use an idempotency/request identifier.
- Count requests at organisation level and reset the allowance at the start of each calendar month in UTC.
- Show usage and remaining allowance to Organisation Admins. Warn at 80% and 100%.
- At the limit, pause further VEA requests until the next reset or a plan upgrade. Do not create automatic overage charges.
- Do not count ordinary non-AI application activity as VEA usage.
- Enterprise VEA allowance and any specialised workloads are agreed in writing.

### 3.6 No automatic overage billing
For the initial release, quotas are hard limits on new consumption, with warnings. There are no surprise charges, automatic top-ups or unapproved overage invoices. Existing records and work remain available subject to role permissions and subscription lifecycle policy.

## 4. Pilot offer

- Offer a **90-day no-charge controlled pilot** to a small cohort of approximately 2–3 construction organisations.
- Pilot access is provisioned manually and recorded against the organisation with start date, end date, named sponsor and review date.
- Standard pilot allowance: 1 active pilot project, up to 10 internal users, up to 10 external client accounts, 25 GB storage and 250 VEA requests per calendar month. Any exception must be recorded and approved.
- Pilot participants receive the agreed core workflows needed for their pilot charter. Access to a module is not a promise that an unfinished workflow is production-ready.
- Pilot status does not automatically become a paid subscription. Conversion requires an explicit written agreement and selection of a paid plan.
- At pilot end, agree whether to convert, extend once for a documented reason, or close the pilot. Preserve customer data and provide an export/retention route under the applicable agreement.
- Do not enable external client sharing or invite real client users until the Checkpoint 7 authenticated access and release gates pass.

## 5. Billing and commercial terms

### 5.1 Monthly and annual billing
- Monthly billing is the initial default.
- Annual prepayment may be offered after manual billing and support processes are reliable, at **10 months' price for 12 months of service** (two months equivalent free).
- Annual billing is prepaid; no automatic annual renewal until a verified billing process and clear customer consent are in place.
- Prices are quoted in USD. If a legally or operationally required alternative settlement currency is offered, the quote must state the conversion basis, settlement amount and date.

### 5.2 Invoicing and payment
- Begin with manual organisation invoicing and payment reconciliation.
- Do not claim recurring payments, automated renewals, payment webhooks or Paynow subscription billing are live until tested end to end.
- Payment provider selection must account for Zimbabwe merchant eligibility, supported currencies, settlement to the business, fees, refunds, recurring-payment support and reliable webhook verification.
- Applicable taxes must be identified and shown separately where required. Obtain local accounting/tax advice before publishing tax-inclusive claims or final contract wording.

### 5.3 Price changes and plan changes
- Give existing customers at least 30 days' written notice of a price increase.
- New plan upgrades take effect once the organisation accepts the change and the additional payment or invoice arrangement is confirmed. For the manual MVP, do not promise automated prorating.
- Downgrades take effect at the next billing-period boundary.
- If existing usage exceeds a downgraded plan's quotas, retain existing records and access; block only new consumption that would exceed the lower limits. Give the Organisation Admin a reasonable period to reduce usage or upgrade.
- Any negotiated or grandfathered terms must be recorded against the organisation with an approver, reason and effective dates.

## 6. Past-due, grace, suspension and cancellation

- Provide a **14-calendar-day payment grace period** after an invoice due date, with reminders to the billing contact.
- During grace, preserve normal access to existing project data and core workflows. Do not disable safety-critical access to customer records solely because of a delayed payment.
- After grace, an authorised platform administrator may suspend new work/creation and VEA consumption, but the organisation must retain a secure route to view and export its data and settle the account.
- Suspension must not delete data, revoke ownership or expose data to another organisation.
- Cancellation takes effect at the end of the paid period unless otherwise agreed.
- Provide a customer data export route and a documented retention/deletion schedule. Do not permanently delete customer data immediately on cancellation.
- The exact statutory retention periods, privacy notice and contract language require local legal review before commercial launch.

## 7. Roles and entitlements are separate controls

Roles and permissions answer **who may perform an action**. Commercial entitlements answer **whether the organisation's plan includes the feature or remaining quota**. Both checks are required.

A valid subscription must never grant a user permissions their role does not allow. An authorised role must not bypass a plan restriction.

Initial machine-readable entitlement catalogue:

| Key | Type | Meaning |
|---|---|---|
| `projects.max_active` | Integer | Maximum active projects |
| `users.max_active` | Integer | Maximum active internal members |
| `storage.max_bytes` | Integer | Maximum organisation storage bytes |
| `client_portal.enabled` | Boolean | Whether client portal capability is included and released |
| `client_portal.max_external_users` | Integer | Maximum active external client identities |
| `vea.enabled` | Boolean | Whether VEA is included and available |
| `vea.monthly_requests` | Integer | Completed VEA requests per calendar month |
| `boq.enabled` | Boolean | BOQ feature entitlement |
| `procurement.enabled` | Boolean | Procurement feature entitlement |
| `finance.enabled` | Boolean | Finance feature entitlement |
| `portfolio_reporting.enabled` | Boolean | Advanced portfolio reporting entitlement |
| `integrations.<provider>.enabled` | Boolean | Access to a specific supported integration |

Keep plan definitions configurable and versioned. Do not scatter hard-coded plan-name checks throughout application code. Do not create an entitlement for a feature until the feature has a defined owner, behaviour and acceptance test.

## 8. Subscription data and lifecycle requirements

Subject to schema review before implementation, the logical model must support:
- Versioned plan catalogue and plan-to-entitlement mapping.
- Organisation subscription with plan version, status, start/end dates and billing reference.
- Organisation-level entitlement overrides with reason, approver, effective dates and audit history.
- Usage counters or metering events for quota-based features.
- Billing-provider event ledger with unique provider event ID and idempotent processing when automated billing is introduced.
- Audit events for plan assignment, plan changes, pilot extensions, overrides, suspension, reactivation and cancellation.

Required states:
- Pilot
- Active
- Past due
- Grace period
- Suspended
- Cancelled
- Expired

Manual pilot and initial paid-plan provisioning is acceptable, provided every change is authorised and audited. Store only non-secret billing-provider references in application tables. Keep provider secrets in the approved secret vault.

## 9. Enforcement requirements

For each protected operation:
1. Authenticate the caller.
2. Resolve the caller's active organisation context.
3. Verify the caller's role/permission.
4. Resolve the organisation's effective subscription and entitlement.
5. Check and reserve quota atomically where consumption occurs.
6. Perform the business operation.
7. Record the relevant usage and audit event.

Enforcement must be server-side and resistant to direct API calls. Prevent race conditions in project, user, storage and VEA quota checks. Ensure service-role functions explicitly resolve the target organisation and do not bypass tenant scoping. UI hiding alone is not enforcement.

## 10. Billing integration requirements (later phase)

Before automated billing:
- Verify provider availability for a Zimbabwe-registered merchant and the intended customer markets.
- Confirm supported currencies, settlement, fees, refunds and recurring-payment capability.
- Define invoice, tax, receipt, failed-payment and refund workflows.
- Verify signed webhooks and deduplicate provider event IDs.
- Make subscription transitions idempotent.
- Test sandbox lifecycle end to end.
- Provide manual reconciliation and support procedures.
- Keep the provider replaceable behind an adapter.

A Paynow payment connection test or merchant credential record is not proof that subscription billing is implemented or production-ready.

## 11. Admin and customer experience

Organisation Admin should be able to view:
- Current plan and subscription status.
- Included capabilities and numerical limits.
- Current usage and remaining quota.
- Renewal/expiry date and billing contact.
- Upgrade/contact-support path.
- Data export and account-closure request path.

Platform administration should support authorised plan assignment, pilot extension, entitlement override, suspension/reactivation and audit review. Privileged actions require role restriction, reason capture and audit history.

## 12. Required acceptance tests

- A user cannot exceed project, internal-user, external-client or storage limits through direct API calls.
- A role permission cannot be bypassed by an enabled plan entitlement.
- A plan entitlement cannot grant access to a user lacking the relevant role.
- Archived projects do not count; reactivation correctly consumes a slot.
- A distinct external client identity is counted once per organisation, even if assigned to multiple projects.
- VEA failed requests and retries are not incorrectly double-counted; completed requests are metered once.
- Monthly VEA reset follows the documented UTC calendar boundary.
- Quota warnings appear at 80% and 100%; no automatic overage charge occurs.
- Plan change updates effective access at the correct time.
- Downgrade over-limit behaviour preserves existing data and blocks only new excess consumption.
- Pilot expiry does not automatically create a paid subscription.
- Past-due, grace and suspension behaviour matches this policy.
- Duplicate/out-of-order billing webhooks do not corrupt subscription state when billing automation is introduced.
- Provider outage does not cause unintended mass suspension.
- Overrides are organisation-scoped, authorised, time-bounded where appropriate and audited.
- Usage reporting reconciles to source events.
- Customer data remains accessible/exportable according to contract and retention policy after cancellation.

## 13. Decisions adopted and validation still required

| Decision | Initial position | Status |
|---|---|---|
| Plan names | Starter, Professional, Business, Enterprise | Adopted |
| Monthly price hypotheses | US$19, US$49, US$119, Enterprise custom | Provisional; not final or locked |
| Billing unit | Per organisation, not per seat | Adopted |
| Reference currency | USD | Adopted; settlement options to verify |
| Quota hypotheses | Projects, internal users, external client accounts, storage, VEA | Provisional; not final or enforced |
| Annual billing | 12 months for the price of 10 | Adopted for later availability |
| Pilot | 90 days, no charge, standard capped allowance | Adopted |
| Pilot conversion | Explicit written agreement; no automatic conversion | Adopted |
| Overage policy | Warnings and hard limits; no automatic overage charges | Adopted |
| Payment operations | Manual invoice and reconciliation initially | Adopted |
| Payment provider | Select only after Zimbabwe merchant/settlement verification | Validation required |
| Tax treatment and contract wording | Apply statutory requirements and show tax separately where required | Local professional validation required |
| Privacy, data retention and cancellation wording | Define in customer terms and privacy notice | Legal validation required |
| Price/quotas after pilots | Review against usage, willingness to pay, support and delivery costs | Pilot validation required |

## 14. Recommended delivery sequence

1. Keep pilot provisioning manual and auditable.
2. Use these provisional price and quota hypotheses only as research prompts; do not treat them as approved commercial decisions.
3. Validate price acceptance, quota fit and support burden with the first 2–3 pilot organisations.
4. Review the current schema and application architecture before adding subscription tables; do not duplicate existing organisation or permission structures.
5. Implement the plan/entitlement catalogue and organisation subscription records.
6. Add server-side enforcement to high-value features and quota-consuming actions.
7. Add usage metering and Organisation Admin visibility.
8. Validate provider eligibility and implement a billing adapter with sandbox lifecycle tests.
9. Add customer self-service billing only after the underlying lifecycle is reliable.

**MVP boundary:** Do not delay the controlled construction pilot for automated recurring billing. Do not sell plan limits as enforced until the relevant server-side enforcement and acceptance tests pass. Do not merge or deploy subscription enforcement as part of this documentation decision.
