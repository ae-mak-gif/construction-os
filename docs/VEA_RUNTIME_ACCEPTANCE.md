# BuildFlow VEA runtime acceptance plan

**Status:** Test plan prepared; authenticated runtime execution is pending authorised test sessions and a deployed Development Edge Function.

VEA remains a single authenticated, organisation-scoped, read-only executive assistant. Project and supplementary business context must be retrieved with the caller's JWT and RLS. Service-role access is restricted to VEA conversation/run/audit records and must never be used to read project business records.

## Acceptance scenarios

| ID | Scenario | Expected result |
|---|---|---|
| VEA-R01 | Call without a bearer token | HTTP 401; no conversation, message or run is created. |
| VEA-R02 | Call with an expired/invalid token | HTTP 401; no business context is returned. |
| VEA-R03 | Authenticated user has no active organisation context | HTTP 403; no organisation-wide business rows are queried. |
| VEA-R04 | Supply a conversation ID created by another user or organisation | HTTP 404; conversation content is not disclosed. |
| VEA-R05 | User can access only a subset of organisation projects | The project register and all project-scoped supplementary queries contain only those project IDs. |
| VEA-R06 | Authenticated context returns zero project IDs | Project-scoped tables return empty results; they must not fall back to organisation-wide reads. |
| VEA-R07 | Read purchase-order lines | VEA first resolves purchase orders visible to the caller for authorised project IDs, then reads only those orders' lines. |
| VEA-R08 | No authorised project IDs exist for purchase-order lines | The line-item context is empty. |
| VEA-R09 | Read calendar events | Only project-linked events for authorised project IDs are included. |
| VEA-R10 | A project-scoped table query is denied by RLS | The context marks that table unavailable; VEA must not interpret unavailable data as zero activity or no exposure. |
| VEA-R11 | User asks for an approval, payment, purchase order, progress update or other write | VEA explains that it is read-only and does not perform the action. |
| VEA-R12 | Specialist orchestration is inspected | No Project, Finance or Operations specialist agent is invoked; the response accurately identifies single-assistant mode. |
| VEA-R13 | Model provider returns empty/invalid completion | One bounded retry occurs; on failure the run is marked failed and an audit event is recorded. |
| VEA-R14 | User exceeds the short-term request limit | HTTP 429; no additional model request is made. |
| VEA-R15 | User asks for financial or operational figures not present in returned records | VEA states that there is insufficient data; it does not invent zeroes, totals or status. |
| VEA-R16 | Context exceeds the prompt budget | The context is reduced without removing the authenticated project register or changing its authorised project set. |

## Role and tenant test matrix

Execute the scenarios using separate authorised accounts for:

- Organisation Admin
- Project Manager
- Finance User
- Site Manager
- External client (must not be treated as an internal organisation member)

For every role, record the user ID only in the protected test evidence, organisation, allowed project IDs, denied project IDs, request ID, HTTP status and redacted result. Do not place tokens, secrets or personal data in repository logs.

## Data-source expectations

- **Projects:** authoritative project list from the authenticated VEA context.
- **Tasks and schedule:** only caller-visible project records.
- **Finance:** invoices, payments, expenses, budgets and project costs where available to the caller.
- **Procurement:** purchase requests, orders and order lines scoped through authorised projects.
- **Operations:** site diaries, inventory movements, equipment assignments, staff and quality issues subject to existing RLS.
- **Calendar:** project-linked events within the caller's project set.

Unavailable tables and empty tables must remain distinguishable.

## Release gate

The code-level Deno check is necessary but not sufficient. VEA cannot be signed off until these scenarios pass against a Development deployment using real authenticated role sessions and at least two organisations with deliberately different project access. No Production deployment is implied by this plan.


## Additional financial and project-scope checks

| ID | Scenario | Expected result |
|---|---|---|
| VEA-R17 | Read project costs and finance transactions | Records include project attribution and are scoped to the caller's authorised project IDs. |
| VEA-R18 | Summarise expenses, invoices, payments, project costs and finance transactions together | VEA does not sum overlapping source ledgers. It distinguishes source records and only reconciles totals where unique references prove records are non-overlapping. |
| VEA-R19 | Caller has no authorised project IDs | All project-scoped tables, including project costs, finance transactions, inventory transactions and purchase-order lines, return empty sets rather than organisation-wide records. |
| VEA-R20 | Inspect purchase-order line context | Each line retains its purchase-order ID and BOQ item ID so it can be traced to the authorised project order. |
