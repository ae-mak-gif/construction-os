# BuildFlow cross-workflow integration and coordination register

**Status date:** 15 December 2026  
**Purpose:** Keep every existing and in-development BuildFlow workflow aligned around one set of project records, permissions, approvals and operational outcomes.

## 1. Governing delivery decisions

- One BuildFlow product, one existing application repository, one existing Vercel project and one authoritative Supabase project: BuildFlow Main (amqknbijdjpcapwkeyyh).
- Do not create another customer database, Supabase project, Vercel project or development branch for BIM.
- The active unified Preview is branch `integration/unified-market-mvp-preview` / Draft PR #42, based on the current BIM viewer implementation and carrying the first-market MVP baseline. PRs #39/#40 remain the underlying stacked BIM work packages.
- Use the eight-checkpoint roadmap as the governing sequence. Implementation may run in parallel; acceptance and release gates remain sequential.
- Keep n8n deferred. It is not a system of record, identity provider or permission authority.
- No Production migration, merge or deployment without the applicable separate approval and release checks.
- Do not repeat completed work unless a verified workflow dependency or release-blocking defect requires it.

## 2. System-of-record ownership

| Domain | Authoritative BuildFlow module / records | What connected modules may do | What they must not do |
|---|---|---|---|
| Organisation, identity and access | Supabase Auth, organisations, organization_members, roles, private.role_permissions, RLS | Consume the authenticated user's organisation, role and project scope | Invent identity, infer permission from UI state, bypass RLS |
| Client and enquiry | CRM: enquiries, clients, contacts | Create a project from an accepted enquiry through the existing project workflow | Create a second client/contact ledger |
| Project identity and membership | Projects: projects, project_members, staff links | Attach module-specific records to the same project_id | Create a second project identity or bypass membership rules |
| Estimates and BOQ | Estimates and boq_items | Accept model-derived quantity suggestions after human review | Automatically overwrite approved BOQ quantities, rates or totals |
| Programme and tasks | schedule_activities, dependencies, tasks and calendar records | Link BIM elements and site progress to existing activity/task IDs | Create a parallel schedule or task ledger |
| Procurement and suppliers | purchase_requests, purchase_orders, purchase_order_items, suppliers and receipts | Suggest materials/quantities from approved BOQ and project needs | Create purchase commitments without authorised approval |
| Inventory | inventory items, transactions and stock records | Reflect approved receipts/issues and material availability | Treat model quantities as stock on hand |
| Cost control and finance | project_budgets, project_costs, invoices, payments and expenses | Compare approved quantities/commitments/actuals and surface variances | Create shadow financial ledgers or mark payments from BIM |
| Site execution | site_diaries, project_updates, inspections and field records | Link dated physical progress and evidence to project/activity/model elements | Treat model geometry as proof that work was installed |
| Risk, quality, safety and RFIs | Existing risks, quality_issues, safety incidents, inspections and project_rfis | Reference model, revision, viewpoint and IFC GlobalIds | Duplicate the authoritative workflow or silently close an existing issue |
| Documents and communications | project_documents, communication_logs and approved provider adapters | Link model source files, BCF packages and notices using controlled permissions | Reuse or weaken project-document bucket policies for BIM |
| BIM | bim_models, bim_model_versions, bim_elements, bim_issues, bim_issue_comments, model-to-domain links | Own model metadata, source revisions, element references, model viewpoints and extracted measurements | Replace Revit/Archicad/Tekla authoring; own BOQ, procurement, finance or programme data |
| Management reporting and VEA | Existing management reports and read-only VEA | Consume authorised source records and report attributed insights | Become the source of truth or execute approvals/financial writes |
| External client portal | Existing client identity, project access and explicit share flags | Later show only specifically approved project/model content | Inherit internal BIM permissions or expose models by default |

## 3. Canonical cross-workflow journeys

### Journey A — Enquiry to controlled project delivery

1. CRM records enquiry and client/contact.
2. An authorised user converts the accepted enquiry into a project using the existing atomic project-creation workflow.
3. Project membership and internal roles are assigned through existing access controls.
4. BOQ, budget and programme records are created against that project.
5. Tasks, approvals and communications reference the same project.
6. Dashboard and management reports read the same persisted records.

**Control:** project creation, client identity and membership must remain atomic and organisation-scoped.

### Journey B — BOQ to procurement, inventory and cost

1. Quantity Surveyor creates or updates estimate/BOQ records.
2. An authorised reviewer approves the commercial baseline.
3. Site or procurement user raises a purchase request against the project and relevant BOQ context.
4. An authorised approver converts the request to a purchase order.
5. Goods receipt updates purchase-order status and inventory through the existing atomic receipt workflow.
6. Actual cost is captured in the existing cost/finance records.
7. Dashboard, cost control and VEA read the same reconciled records.

**Control:** BIM may suggest quantities and materials; it must not create purchase orders, receipts, stock or costs without the existing workflow and approval.

### Journey C — Programme to site progress and management reporting

1. Project Manager creates programme activities and dependencies.
2. Tasks and calendar entries reference the relevant project/activity.
3. Site Manager records daily site diary, progress, labour/equipment use and evidence.
4. Project progress and schedule variance are updated using the existing workflow.
5. Risk, quality, safety and RFI records are raised through their existing registers.
6. Dashboard, management reports and VEA consume the latest authorised data.

**Control:** model-linked progress is additional traceability, not a replacement for the site diary or schedule record.

### Journey D — BIM to commercial and construction control

1. BIM workspace attaches one or more IFC models to an existing BuildFlow project.
2. Source IFC revisions are immutable and retained with source application, schema and uploader metadata.
3. That Open Engine viewer loads a stored Fragments derivative or converts the source in the browser for the first MVP increment.
4. Component selection identifies the model version, IFC GlobalId, class, storey and available properties.
5. A trusted extraction step stores quantities with units, measurement basis, model revision and source element.
6. BuildFlow suggests element-to-BOQ mappings; an authorised Quantity Surveyor reviews and approves each mapping.
7. Approved links can inform existing schedule activities and model-linked progress records.
8. Procurement and cost modules may display impacts from approved quantities and existing records.
9. BCF issues preserve topic GUIDs, comments, viewpoints, source author and selected IFC GlobalIds.
10. VEA reads the connected records and reports source revision, measurement provenance, incomplete coverage and uncertainty.

**Control:** no extracted quantity becomes contractual, payable, approved BOQ or procurement commitment without a human decision in the owning module.

### Journey E — Model issues to quality/RFI resolution

1. A design or coordination issue is created from a selected model component/viewpoint.
2. BIM issue records retain model_id, model_version_id, IFC GlobalIds, author, severity, status and comments.
3. If the issue becomes a formal RFI, quality issue or safety issue, the user creates/links the corresponding existing authoritative record.
4. Both records retain cross-references; the owning workflow controls approval, due date, closure and audit.
5. BCF exchange preserves the external coordination context without silently changing BuildFlow issue status.

**Control:** BIM issue status and formal project RFI/quality status must not drift without explicit cross-linking and user action.

### Journey F — External client visibility

1. Internal model register and viewer are available only to authorised internal roles.
2. Client portal remains a separate identity path and does not imply internal organisation membership.
3. A future client-facing model view requires a separate explicit per-project share permission, approved content/version and authenticated allowed/denied tests.
4. No model, IFC source, Fragments derivative or BCF package is shared by default.

**Control:** existing client document/financial sharing flags remain OFF until their own acceptance gate passes; BIM sharing is separately gated.

## 4. BIM-to-module integration contracts

Every BIM-linked record must retain the following context where applicable:

- organization_id — tenant boundary.
- project_id — project boundary.
- model_id and model_version_id — exact source model and revision.
- ifc_global_id — stable component reference within the IFC model.
- source_application, ifc_schema, original_filename and source revision — provenance.
- quantity, unit, quantity_basis, extraction method and extraction timestamp — measurement provenance.
- created_by, approved_by, timestamps and audit event — human accountability.
- source_record_type and source_record_id for links to the existing BOQ, schedule, procurement, cost or site record.

### BOQ contract

- BIM quantities are proposals until reviewed.
- boq_items remains authoritative for description, unit, rate, commercial quantity and amount.
- A mapping stores the element, BOQ item, measurement basis, proposed quantity, review state and approver.
- Approval records the reviewer and time; it does not silently overwrite the BOQ item.
- Unit mismatches and model/BOQ quantity variances must be visible.

### Schedule and progress contract

- schedule_activities remains authoritative for activity names, dates, dependencies, baselines and programme status.
- BIM element links reference existing activity IDs in the same organisation and project.
- bim_progress_records stores dated element-level planned/actual physical progress and quantity installed.
- Site diaries and inspections remain the evidence source for what happened on site.
- A model revision change does not retroactively rewrite previously recorded progress.

### Cost and procurement contract

- Existing project budgets, project costs, purchase requests, purchase orders and inventory remain authoritative.
- BIM can show estimated material demand and compare it with approved BOQ/procurement records.
- No automatic PO, goods receipt, inventory adjustment, invoice, payment or budget amendment is permitted.
- Commercial values are sourced from existing records and permissions, not recomputed as a parallel ledger.

## 5. Cross-module security invariants

1. Every query and write is scoped by the authenticated user's organisation and accessible project.
2. A foreign key or link must not permit a record from another organisation or project to be attached.
3. Browser-side validation is for usability; RLS, constraints and server-side checks enforce access.
4. No service-role key is shipped to the browser.
5. Original IFC files and stored revision derivatives are immutable to ordinary authenticated users. Only the original uploader can complete/fail the initial source upload; any authorised BIM uploader in the same project may process a derivative.
6. Model access uses private storage and short-lived signed URLs.
7. External client access is separate and explicitly granted; no default model sharing.
8. VEA is read-only and reports the exact source records/revisions used.
9. Consequential commercial or operational actions remain in the owning module and require its existing permissions/approval path.
10. Human-authored records are auditable; AI suggestions are clearly distinguished from verified records.

## 6. Shared release and regression gates

| Gate | Cross-workflow acceptance | Required evidence |
|---|---|---|
| A — Foundation | RLS, tenant/project scope, model storage, role permissions, immutable source and revision integrity | Authenticated positive/negative tests; no cross-tenant or cross-project access |
| B — Viewer | IFC upload, conversion, Fragments reuse, element selection/properties, revision viewing and BCF exchange | Real IFC2x3/IFC4/IFC4.3 fixtures; browser logs; performance and memory measurements; BCF round-trip |
| C — Commercial and operational links | Element → BOQ review/approval → schedule → site progress; procurement/cost impact reads | Same-project foreign-key proof; human approval evidence; reconciliation to existing ledgers |
| D — Management intelligence | VEA/reporting reads BIM and operational data without inventing or writing records | Source attribution, incomplete coverage and read-only proof |
| E — Pilot | Contractor/consultant completes one real model-to-BOQ-to-progress journey | Pilot evidence, user feedback, no sample-only workflow dependency |

## 7. Existing workstream coordination snapshot

| Workstream | Existing PR / branch | Current status | Next dependency |
|---|---|---|---|
| First market MVP integration | PR #35 baseline, assembled in PR #42 / integration/unified-market-mvp-preview | Baseline included in unified Preview; PR #42 Draft | Fresh CI/Preview for follow-on fixes, then authenticated connected workflow acceptance |
| Client portal approved sharing | PR #36 / feature/client-portal-approved-sharing | Draft; approved additive migrations applied to BuildFlow Main; both share switches OFF | Authenticated external-client allowed/denied tests |
| Pilot operations and commercial pack | PR #37 / existing pilot documentation branch | Draft; onboarding/UAT/support/pricing materials prepared | Keep pilot charter separate; complete release gates first |
| Communications and Resend test mode | PR #38 / existing communications branch | Draft; safe domain-free API test path and permission hardening in code | Authenticated tests; do not enable customer sending until sender domain is verified |
| BIM foundation | PR #39 / feature/buildflow-bim-mvp-foundation | Draft; workspace/register and corrected schema proposal | Migration-history and target-environment gate |
| BIM viewer and coordination | PR #40 implementation, assembled in PR #42 / integration/unified-market-mvp-preview | Draft; viewer, Fragments, revision and BCF prototype in code | Real IFC/BCF browser tests and secure database installation |

This register is a coordination aid, not a replacement for the canonical eight-checkpoint roadmap or the source PRs.

## 8. Current constraints and next execution order

- The only BuildFlow backend is BuildFlow Main. Current live inspection found 70 migration-ledger entries and no BIM tables. Branch-scoped Preview URL and publishable-key variables are now configured for the two existing BIM branches, reusing the same BuildFlow Main endpoint as the main integration Preview.
- The BIM schema proposal remains unapplied. It has been corrected for permission-catalog registration, column-level grants, project/model composite references, shared schedule-link visibility and immutable source artifacts. The browser now displays a bounded IFC quantity preview; it is non-persistent and has no commercial side effects.
- Vercel has separate Production-target Supabase URL/key variables; the Production URL value is masked and could not be independently verified. Do not apply the BIM migration until the actual Production project reference is confirmed and the existing migration history is reconciled.
- Continue code and documentation work on the existing BIM branch; do not create another branch or project.
- Parallel implementation: viewer/BCF hardening, bounded browser quantity preview (implemented, read-only), on-demand viewer loading, trusted extraction/persistence design, BOQ mapping UI contracts, schedule/progress contracts and cross-module regression planning.
- Sequential dependencies: confirm database target → generate a proper timestamped migration using Supabase CLI → apply to the authorised Development target → authenticated RLS/storage tests → real IFC/BCF fixtures → trusted extraction → human-reviewed BOQ mapping → schedule/progress → procurement/cost/VEA.
- Keep Production protected and do not merge the Draft PR chain merely because Preview builds pass.


## Latest build and BIM implementation coordination — 14 December 2026

- PR #40's latest merge-candidate CI run #410 passed dependency-security and application validation. Production dependencies audit clean; the full-tree moderate/high/critical gate passed with one low-severity development-tree `minimatch` advisory retained for a reviewed lockfile update.
- Vercel Preview for `eda86cd` is READY. The current non-blocking notices are the large on-demand BIM viewer bundle, npm `cache-dir` configuration and Node `punycode` deprecation. The viewer remains separately lazy-loaded from the BIM workspace.
- Corrected the IFC GlobalId fallback in the quantity preview. Added `docs/bim/BIM_TRUSTED_EXTRACTION_AND_BOQ_MAPPING.md` to define the server-side trust boundary, source hash and parser provenance, idempotent processing, unit safety and human approval rules.
- Added BIM-C12–BIM-C18 acceptance cases for trusted worker provenance, forged browser payload rejection, idempotency, tenant/project/version integrity, unit compatibility, BOQ no-side-effects and revision review.
- The earlier 33 strict Deno diagnostics in the paused `vea-chat` specialist orchestration remain a separate VEA debt; the current CI job does not include that paused path. Keep the three-specialist VEA scope read-only and paused until corrected.
- Next: after endpoint isolation and migration-history gates, generate/apply the reviewed Development migration, test RLS/storage, implement trusted extraction persistence, then human-reviewed BOQ mapping, schedule/progress and cost/procurement visibility. Do not let BIM block unrelated workflow acceptance.


## VEA CI coverage and specialist pause — 14 December 2026

- Removed the unreachable paused specialist orchestration implementation from `vea-chat`; the live design remains single-assistant, authenticated and read-only until Project, Finance and Operations are reintroduced through a separately tested implementation.
- Fixed the stale reference revealed by strict Deno typechecking and added `vea-chat/index.ts` to the existing CI Deno check step.
- CI run #416 passed: Edge Function Deno checks including VEA, lint, app TypeScript, production Vite build, production audit and full-tree moderate-and-above dependency audit.
- The prior diagnostic run #415 caught the stale reference; the correction is verified by run #416.
- Vercel build rate limiting prevented a new Preview for the Edge Function-only change. Last frontend Preview remains READY on `96f264c`; no Supabase function deployment was performed.
- Next VEA gate is authenticated runtime testing from a signed-in BuildFlow session, followed by a separate three-specialist design/implementation when the user authorises reactivation. No migration, PR merge or Production deployment.


## Unified Preview and cross-workflow execution update — 15 December 2026

- Draft PR #42 is the single current Preview candidate. It consolidates the first-market MVP baseline with the BIM viewer branch; the earlier branch comparison showed 201 commits ahead and zero behind from the MVP baseline to the BIM viewer head.
- The client portal and integration hardening source is present in the candidate. Client Portal document and finance data remains explicitly share-flag controlled; external sharing remains OFF until allowed/denied authenticated tests pass.
- Two follow-on fixes were committed to the candidate: Communications live-message hydration now follows asynchronous record changes; Client Portal document/financial requests are isolated by request ID so late responses cannot replace data for a newly selected project.
- Initial candidate CI run #454 and follow-on CI run #459 both passed. The current Preview for branch head `db45432862c752125018284b144c8411b565481f` is READY: https://construction-rb0wfbe6i-aemakazhe-9121s-projects.vercel.app.
- The two code changes are confined to `src/pages/Communications.tsx` and `src/pages/ClientPortal.tsx`; no schema, migration, permission policy, provider credential or Production setting changed.
- Parallel work may continue on independent test coverage, BIM fixtures and release evidence. Sequential acceptance still requires signed-in role sessions, real IFC/BCF packages, VEA runtime checks and the backup/restore drill.
