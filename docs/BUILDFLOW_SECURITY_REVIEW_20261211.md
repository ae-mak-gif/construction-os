# BuildFlow Security Review and Hardening — 11 December 2026

## Purpose and scope

Record a focused security review of BuildFlow Main and the current integration candidate. This review uses read-only database metadata and deployed Edge Function source inspection. It is not a penetration test, a certification, or proof that every application workflow has passed authenticated acceptance.

## Confirmed security baseline

- BuildFlow Main project `amqknbijdjpcapwkeyyh` reports `ACTIVE_HEALTHY`.
- All 57 inspected application tables in the exposed `public` schema have Row Level Security (RLS) enabled.
- All four inspected application tables in the non-exposed `private` schema also have RLS enabled and no direct table privileges for `anon` or `authenticated`.
- The inspected policy inventory contained no policy assigned to `anon` or `public`.
- The project-scope guard policies are explicitly **RESTRICTIVE**. They add project-access checks alongside the permissive role-specific policies; they do not override those permissions.
- Client document and financial share switches remain OFF. The active pilot share has `can_view_documents=false` and `can_view_financials=false`.
- Privileged database functions inspected in the `private` schema use an empty `search_path`. Their caller permissions and row-level checks were reviewed for the selected access, project, finance, procurement, CRM and client-portal paths.
- The integration manager verifies the authenticated user and the organisation's integration-management permission before using its service-role client.
- The VEA endpoint verifies the user session, obtains the organisation context from the authenticated `vea-context` function, and reads business records using the caller's JWT/RLS. Its current mode is single-assistant and read-only; service-role writes are limited to VEA conversation, run and audit records.
- CI for the current PR #35, #36 and #37 heads completed successfully. The workflow includes production dependency audit at low severity and a full-tree audit at moderate severity and above.

## Findings and changes prepared in this branch

### SEC-01 — Communication send permission was not enforced server-side

**Finding:** `send-communication` verified active organisation membership, then used a service-role client to create/send email and write communication logs. The database's normal `communication_logs` insert policy requires `communications.create`, but the Edge Function bypassed that policy with its service-role client and did not independently check the permission.

**Change prepared:** Require `has_org_permission(organization_id, 'communications.create')` through the caller's authenticated client before any privileged send operation. Permission-check failures fail closed with HTTP 403.

**Acceptance still required:** Test an authorised sender succeeds and an active organisation member without `communications.create` receives 403; verify no email is sent and no communication log is written in the denied case.

### SEC-02 — Hourly email limit could be bypassed using saved drafts

**Finding:** The 30-per-hour count was performed only when the function created a new message. Sending an existing saved draft skipped the limit.

**Change prepared:** Apply the limit immediately before either send path and count the caller's outbound email communication-log entries in the preceding hour. A count-query error fails closed with HTTP 503.

**Acceptance still required:** Test the cap with both newly composed emails and pre-existing drafts, including provider failures and concurrent requests. The current count-based cap is a practical MVP guard, not a fully atomic distributed rate limiter.

### SEC-03 — Google OAuth completion page did not escape dynamic text

**Finding:** The callback page interpolated the Google account label into HTML without escaping it.

**Change prepared:** Escape HTML-sensitive characters before inserting the completion message into the page.

**Acceptance still required:** Verify normal account labels display correctly and a test label containing HTML metacharacters renders as text, not markup.

## Outstanding controls and release gates

### SEC-04 — Built-in leaked-password protection is plan-gated

Supabase Auth currently reports the leaked-password protection warning. Supabase documents its built-in Pwned Passwords protection as available on Pro and above. BuildFlow Main is currently on the Free plan, so this is not a setting that can simply be enabled within the present plan.

**Decision required before external pilot:** either approve a Supabase Pro upgrade to use the built-in protection, or remain on Free and record this as an accepted plan limitation with compensating controls: a strong minimum password length and complexity policy, confirmed email addresses, bot protection/CAPTCHA where supported, MFA for organisation administrators, sensible Auth rate limits, and monitoring. These controls reduce risk but do not provide the same breached-password screening. No plan upgrade or Auth setting change was made by this review.

After the chosen path is applied, rerun the Supabase Auth security advisor and record the result.

### SEC-05 — Authenticated role and tenant-boundary tests remain outstanding

Run negative and positive tests with controlled accounts for Organisation Admin, Project Manager, Finance User, Site Manager and External Client. Verify denied operations as carefully as allowed ones, including cross-organisation record IDs and project membership boundaries.

### SEC-06 — Client portal sharing must remain disabled until tested

Keep both document and financial sharing switches OFF until a separate external-client account proves:
- no project is visible without an active client access link and project share;
- no documents are visible when the project document flag is OFF;
- only approved documents explicitly released to the client are downloadable when enabled;
- only the intended client-facing invoice and received-payment fields are returned when finance sharing is enabled;
- signed document access expires and fails after access is revoked.

### SEC-07 — Backup and restore evidence

Complete a controlled backup/restore drill through the authorised Supabase process and record the restore evidence before pilot release.

### SEC-08 — CORS and abuse-resistance hardening

The inspected Edge Functions use wildcard CORS response headers. This is not authentication and does not bypass their Bearer-session and permission checks by itself. Review a narrow allowlist for the actual BuildFlow application origins, preserving required Preview testing and the Google OAuth browser callback. Add bounded rate controls to OAuth initiation and integration-management endpoints where appropriate.

### SEC-09 — Dependency advisory

The current CI policy documents one low-severity `minimatch` advisory confined to a development dependency, with no upstream fix available for the current release line at the time of the recorded CI review. Production dependencies are audited at low severity; moderate/high/critical findings across the full tree fail CI. Revisit the development advisory when an upstream fix is available.

## Work deliberately not performed

- No live migration, database write, policy change, Auth setting change, provider credential entry, provider connection, client-share toggle, PR merge or Production deployment.
- No service-role token was used to simulate a user or bypass RLS.
- No claim is made that authenticated role UAT, external-client UAT, VEA runtime UAT or backup/restore acceptance has passed.

## Branch validation and release treatment

The code changes in this branch are review candidates only. They must pass CI and Preview, receive code review, and then be deployed to the appropriate Supabase environment through the normal authorised release sequence. Do not deploy these Edge Function changes directly to BuildFlow Main from this branch. Do not merge the dependency stack or deploy Production without the separate release approval.

### SEC-10 — Domain-free Resend development verification

**Finding:** The existing Resend connection test required the configured sender domain to appear as verified in the account, which prevented a safe API-key test before the organisation owns a sending domain.

**Change prepared:** When the sender is exactly `onboarding@resend.dev`, the integration manager sends a single test event to Resend's reserved `delivered@resend.dev` test recipient. A successful check records `test_mode=true` and leaves the integration in `pending_setup`; the normal email-sending Edge Function still requires `status=connected`, so this does not enable customer email delivery. A verified organisation-owned domain is required to move to connected production sending.

**Provider constraint:** Resend documents `delivered@resend.dev` and related `resend.dev` recipients as test addresses for simulating delivery events; these test emails count against the account sending quota. See [Resend Send Test Emails](https://resend.com/docs/dashboard/emails/send-test-emails).

**Acceptance still required:** With the user's Resend API key, confirm the test event appears in Resend and BuildFlow keeps the integration pending. Then verify that the email send endpoint rejects the pending test-mode integration.

### SEC-11 — Existing VEA specialist-orchestration code has strict typecheck debt

**Finding:** A strict Deno check of the deployed-source snapshot for `vea-chat` reported 33 TypeScript diagnostics, concentrated in the specialist orchestration/synthesis path (nullable parent/child run records, optional Groq key handling and unknown error values). Specialist orchestration is currently paused and BuildFlow is operating in single-assistant mode.

**Treatment:** This security PR typechecks only the three Edge Functions it changes. The existing VEA diagnostics are recorded as a separate follow-up and must be resolved before specialist orchestration is re-enabled. This does not replace authenticated runtime acceptance of the currently active single-assistant VEA path.
