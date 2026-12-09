# BuildFlow External Integration and Backend Architecture

**Status:** MVP architecture baseline  
**Primary database:** BuildFlow Main — Supabase project `amqknbijdjpcapwkeyyh`  
**Application:** Vercel project `construction-os`  
**Automation platform:** Deliberately deferred until core workflow acceptance is complete.

## 1. Recommended architecture

BuildFlow uses one central Supabase project with organisation-scoped records. Each construction company is a tenant inside the same application and database. The existing `organization_id` relationships, Row Level Security (RLS), role permissions and explicit client portal shares provide the data boundary.

Do not create a separate Supabase project or database for every customer at the MVP stage. That would multiply migrations, backups, monitoring, credentials, deployments and support work. Consider a dedicated database only for a future enterprise customer with a contractual data-residency, isolation or regulatory requirement.

Core components:

- **Vercel:** web application, authenticated user interface and same-origin API routes.
- **Supabase Auth:** user identity and session tokens.
- **Supabase Postgres:** authoritative business records, organisation scoping, RBAC and RLS.
- **Supabase Storage:** private project-document bucket with tenant/project/document path structure.
- **Supabase Edge Functions:** trusted server-side integration, OAuth callbacks and provider API calls.
- **Supabase Vault:** organisation-specific provider credentials; browser clients never read provider secrets.
- **External providers:** WhatsApp Business, transactional email, Google Drive/Calendar, Zimbabwe SMS and payment providers.
- **Automation platform (later):** optional orchestration for cross-app and scheduled workflows. It is not a second database or system of record.

## 2. Existing integration foundation

The repository already contains an organisation-scoped integration registry and settings UI.

| Capability | Existing implementation | Remaining work |
|---|---|---|
| Provider registry | `organization_integrations`, one row per organisation/provider | Keep as source of connection status |
| Secret storage | `private.organization_integration_secrets` references Supabase Vault secrets; service-role-only RPCs | Keep credentials out of browser, logs and Git |
| Connection administration | `integration-manager` Edge Function checks authenticated user and `organization.manage_members` permission | Continue using this as the management boundary |
| Email | Resend credentials can be saved and sender domain verified; `send-communication` sends saved email messages | Complete end-to-end delivery, failure and audit acceptance |
| WhatsApp | Meta token and phone-number ID can be saved and connection-tested | Outbound template messaging, inbound webhook verification, opt-in tracking, delivery status and retries still need implementation |
| Google Calendar | OAuth authorisation flow uses organisation context and limited `calendar.events` scope | Complete event sync and conflict handling |
| Google Drive | OAuth authorisation flow uses limited `drive.file` scope | Complete file routing and sharing workflow |
| SMS | Paynow TXT credentials can be saved and account balance connection-tested | Implement controlled SMS send workflow and delivery outcomes |
| Paynow payments | Credential storage exists | Keep pending; implement sandbox payment, signed callback validation, idempotent reconciliation and refund/reversal controls before activation |

Google OAuth uses a server-side callback at the BuildFlow Main Supabase `google-oauth` Edge Function. Its client ID, client secret and redirect configuration belong in Supabase Function secrets, never in the Vite client or repository.

## 3. Per-organisation connection model

Each customer organisation connects and owns its own provider account wherever the provider supports it.

1. An organisation administrator opens **Settings → External connections**.
2. The administrator configures the organisation's provider account or authorises Google through OAuth.
3. The authenticated server function checks the user's permission for that organisation.
4. Credentials are stored in Supabase Vault. The application stores only the provider status, safe account label and non-secret metadata in `organization_integrations`.
5. BuildFlow tests the connection without sending a customer message or creating a payment.
6. Only a verified connection can be activated for its supported workflows.
7. Disconnecting a provider removes its stored Vault credential and updates the connection status.

Never use one global WhatsApp number, email sender or Google Drive account to hold every customer's confidential correspondence by default. BuildFlow's own operational notifications can use a platform-owned account where appropriate, but client-facing communication should use an explicitly configured sender and organisation-level consent.

## 4. WhatsApp Business connection requirements

Use the official Meta WhatsApp Business Platform Cloud API, not personal WhatsApp automation or browser scraping.

The organisation/customer needs:

- A Meta Business Portfolio and WhatsApp Business Account.
- A business phone number registered for the WhatsApp Business Platform.
- The WhatsApp phone-number ID.
- A suitable system-user access token with the required messaging permissions.
- Business verification and display-name/number setup where Meta requires them.
- Approved message templates for business-initiated messages outside the customer-service window.
- Documented customer opt-in and a process to honour opt-outs.
- A verified HTTPS webhook endpoint for inbound messages and delivery/read/failure status events.

The existing BuildFlow settings screen currently accepts the Meta access token and phone-number ID and can test the connection. This does **not** mean production WhatsApp messaging is complete. Do not tell pilot customers that WhatsApp delivery is active until the send adapter, templates, webhook signature/verification, opt-in controls, audit trail and failure handling have passed acceptance.

Meta's official developer entry point: https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/

## 5. Recommended integration event flow

BuildFlow remains responsible for validating business actions and writing the authoritative record.

**Application action → database transaction → durable outbox/event → provider adapter → external service → delivery callback → status/audit update**

Implementation requirements before enabling unattended delivery:

- Use an outbox or durable event record written in the same transaction as the business event.
- Include organisation ID, event type, resource ID, idempotency key and a minimal non-sensitive payload.
- Resolve the organisation's own connected provider credentials server-side.
- Apply recipient consent, template rules and permission checks before sending.
- Retry transient failures with bounded exponential backoff.
- Do not retry permanent provider errors indefinitely.
- Record provider message IDs, timestamps and final delivery state without logging tokens or message secrets.
- Verify webhook signatures and deduplicate callbacks.
- Keep payment callbacks separate from messaging callbacks and verify payment signatures before reconciling money.
- Do not let Make, Activepieces, Zapier or another external automation tool write directly to the production database using a service-role key.

## 6. Data and document boundaries

- Business records remain in BuildFlow Main and are separated by organisation-level RLS.
- Documents remain in the private `project-documents` bucket. Client downloads must use short-lived signed URLs and a storage policy that rechecks active client access, the project share, approved document status and the explicit document-release flag.
- Client-facing financial information is a deliberate whitelist: issued invoices and received-payment totals/balances only.
- Internal budgets, supplier invoices/costs, payroll, expenses, margins, cash-flow forecasts and internal management reports remain private.
- External automation providers receive only the minimum event data needed for their task. Avoid sending full project records or financial datasets to automation tools.

## 7. Integration rollout order

1. **Email:** finish acceptance of the existing Resend configuration and delivery path.
2. **WhatsApp:** complete Meta send adapter, templates, opt-in, inbound/status webhooks and retries; start with internal pilot notifications.
3. **Google Drive:** finish approved document routing and permission-aware access.
4. **Google Calendar:** synchronise selected project milestones and meetings.
5. **SMS:** add Paynow TXT delivery after email/WhatsApp fallback rules are established.
6. **Payments/accounting:** later, after sandbox callbacks and reconciliation controls are proven.

## 8. Automation platform decision (deferred)

Do not install or depend on an automation platform to make the current MVP operational. BuildFlow's in-app workflows remain the system of record.

When core workflows and integrations have been accepted, run a small, non-production trial:

- **Make:** strongest visible regional professional footprint and broad app catalogue; suitable where customer familiarity and ready-made connectors matter.
- **Activepieces:** strongest first free/open-source trial; useful where long flows, self-hosting and avoiding per-step credit consumption matter.
- **Zapier:** not preferred for BuildFlow's multi-step workflows because the free tier is restrictive.

The automation platform must be replaceable. Use documented webhooks and narrow APIs, not platform-specific database coupling. Select based on an actual BuildFlow workload and monthly run count, not popularity alone.

## 9. MVP guardrails

- No per-customer database provisioning for the current MVP.
- No provider secret in browser storage, source code, GitHub, chat or client-visible logs.
- No production messaging, payment collection or document distribution without a verified provider connection and an explicit organisation-level configuration.
- No production migration or deployment without the separate required approval.
- No automation-platform subscription or paid upgrade without an explicit budget decision.
