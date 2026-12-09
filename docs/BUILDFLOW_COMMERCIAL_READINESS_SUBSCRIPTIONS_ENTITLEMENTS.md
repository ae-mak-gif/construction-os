# BuildFlow Commercial Readiness: Subscriptions and Entitlements

**Status:** Requirements baseline — design and implementation planning  
**Scope:** Commercial SaaS administration after the first controlled MVP workflows are stable.  
**Important:** Do not advertise paid-tier limits or feature restrictions as enforced until server-side entitlement checks and lifecycle tests pass.

## 1. Product principles

- One BuildFlow Main multi-tenant database remains the MVP system of record.
- A subscription belongs to an organisation, not an individual user.
- Roles and permissions answer **who may do something**; entitlements answer **whether the organisation's plan includes that capability or usage allowance**. Both checks are required.
- UI hiding is not enforcement. Validate entitlements server-side in trusted API/Edge Function/RPC paths and database policies where appropriate.
- Existing users must not lose access unexpectedly because of a billing-provider outage or delayed webhook. Define and document grace behaviour.
- Never store payment credentials or provider secrets in application-readable tables or browser storage.
- Manual pilot provisioning is acceptable during controlled pilot; do not block the MVP on a full billing portal.

## 2. Proposed plan model (commercial decisions pending)

Use configurable plan definitions rather than hard-coded checks throughout the application.

| Plan concept | Intended audience | Illustrative packaging only |
|---|---|---|
| Starter | Small contractor / single project | Core project, site and document workflows with conservative user/project limits |
| Professional | Growing contractor | More projects/users, BOQ, procurement, finance and management reporting |
| Business | Established contractor | Portfolio controls, expanded roles, client collaboration and advanced reporting |
| Enterprise | Larger or specialised organisation | Negotiated limits, advanced governance, support and potential dedicated requirements |

These are packaging placeholders, not approved prices, final feature commitments or currently enforced product tiers. Pricing, billing cadence, currencies, tax treatment, grace periods and limits require a commercial decision.

## 3. Entitlement catalogue

Define entitlements by stable machine-readable key, with display name, description, value type, default, plan mapping and enforcement locations.

Potential dimensions:
- `projects.max_active`
- `users.max_active`
- `storage.max_bytes`
- `documents.enabled`
- `boq.enabled`
- `procurement.enabled`
- `finance.enabled`
- `client_portal.enabled`
- `client_portal.max_external_users`
- `vea.enabled`
- `vea.monthly_requests`
- `integrations.email.enabled`
- `integrations.whatsapp.enabled`
- `integrations.google_drive.enabled`
- `integrations.google_calendar.enabled`
- `integrations.sms.enabled`
- `portfolio_reporting.enabled`
- `audit_export.enabled`

Do not implement every possible entitlement automatically. Confirm product packaging and actual usage needs first. Distinguish boolean feature flags from numeric quotas and configurable policy values.

## 4. Subscription lifecycle

Required states:
- Trial / pilot (if used)
- Active
- Past due
- Grace period
- Suspended
- Cancelled
- Expired

Required lifecycle events:
1. Organisation created and manually assigned a pilot or commercial plan.
2. Subscription activated with start/end dates and billing reference.
3. Plan changed, with effective date and any grandfathering decision.
4. Payment success/failure received and verified from the billing provider.
5. Grace period entered/exited according to policy.
6. Subscription suspended or cancelled with authorised reason.
7. Data export and retention process applied at contract end.

Pilot organisations may be provisioned manually with an explicit pilot status and expiry/review date. Do not imply that a pilot is a paid subscription.

## 5. Data model requirements

Subject to schema review before implementation, the logical model should support:
- Plan catalogue and versioned plan definitions.
- Entitlement catalogue and plan-to-entitlement mapping.
- Organisation subscription with status, dates, plan version and billing reference.
- Organisation-level entitlement overrides with reason, approver, effective dates and audit history.
- Usage counters or metering events for quota-based features.
- Billing-provider event ledger with unique provider event ID and idempotent processing.
- Audit events for plan changes, overrides, suspensions and administrative access.

Avoid copying provider payment credentials into these tables. Store only non-secret provider identifiers and references. Keep provider secrets in the approved secret vault.

## 6. Enforcement requirements

Every protected operation should apply checks in this order:
1. Authenticate the caller.
2. Resolve the caller's active organisation context.
3. Verify the caller's role/permission for the action.
4. Resolve the organisation's effective subscription and entitlement.
5. Check quota atomically where a quota is consumed.
6. Perform the business operation.
7. Record the relevant audit/usage event.

For high-impact operations, enforcement must be server-side and resistant to direct API calls. Avoid race conditions in project/user/storage quota checks. Ensure service-role functions explicitly resolve the target organisation and do not bypass tenant scoping.

## 7. Billing integration requirements (later phase)

Before automated billing:
- Select provider based on Zimbabwe availability, supported currencies, settlement, fees, refunds and recurring-payment capabilities.
- Define invoice, tax, receipt, failed-payment and refund workflows.
- Verify signed webhooks and deduplicate provider event IDs.
- Make subscription transitions idempotent.
- Provide a manual reconciliation and support process.
- Test sandbox lifecycle end to end.
- Keep billing provider replaceable behind an adapter.

Paynow payment credential storage or a connection test is not proof that subscription billing is implemented or production-ready.

## 8. Admin and customer experience

Organisation Admin should be able to view:
- Current plan and status.
- Included features and limits.
- Current usage and remaining quota.
- Renewal/expiry date and billing contact.
- Upgrade/contact-support path.
- Data export/closure request path.

Platform administration should support authorised plan assignment, pilot extension, entitlement override, suspension/reactivation and audit review. All privileged actions require role restriction, reason capture and audit history.

## 9. Required acceptance tests

- A user cannot exceed project/user/storage limits through direct API calls.
- A role permission cannot be bypassed by an enabled plan entitlement.
- A plan entitlement cannot grant access to a user lacking the relevant role.
- Plan change updates effective access at the correct time.
- Expiry, grace, past-due and suspension behaviour match documented policy.
- Duplicate/out-of-order billing webhooks do not double-charge or corrupt subscription state.
- Provider outage does not cause unintended mass suspension.
- Overrides are scoped to one organisation, time-bounded where appropriate and audited.
- Usage reporting reconciles to source events.
- Customer data remains accessible/exportable according to the contract and retention policy after cancellation.

## 10. Decisions required before implementation

| Decision | Owner | Status |
|---|---|---|
| Final plan names and target customer segments | Product/commercial owner | Pending |
| Feature packaging by plan | Product owner | Pending |
| User/project/storage/VEA quotas | Product + operations | Pending |
| Prices, billing cadence and currencies | Commercial owner | Pending |
| Payment provider and settlement requirements | Commercial + finance | Pending |
| Trial/pilot duration and conversion policy | Product/commercial owner | Pending |
| Grace period, suspension and cancellation policy | Commercial + legal | Pending |
| Tax, invoicing, privacy and retention requirements | Finance/legal | Pending |

## 11. Recommended delivery sequence

1. Keep pilot provisioning manual and auditable.
2. Approve plan packaging and quota definitions.
3. Implement plan/entitlement catalogue and organisation subscription records.
4. Add server-side enforcement to high-value features and quota-consuming actions.
5. Add usage metering and organisation admin visibility.
6. Add billing provider adapter and sandbox lifecycle tests.
7. Add customer self-service billing only after the underlying lifecycle is reliable.

**MVP boundary:** do not delay the controlled construction pilot for automated recurring billing. Do not sell enforced tier limits until the relevant server-side enforcement and acceptance tests pass.
