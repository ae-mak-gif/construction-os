# BuildFlow Product Doctrine — Governing Source of Truth

**Adopted:** 16 December 2026  
**Product:** BuildFlow Construction OS  
**Repository:** `ae-mak-gif/construction-os`

This document records the product-development doctrine approved by the founder. It is to be read together with the unified eight-checkpoint roadmap and supersedes conflicting wording or checkpoint ordering in older engineering notes. It does not authorise Production changes, schema changes, paid services or merges.

## 1. Product objective

BuildFlow's first market-ready MVP must be both:

1. A connected project-delivery product that construction businesses can use to manage real construction work end-to-end.
2. A miniature, operational representation of every major future BuildFlow Construction OS capability, with no conflict in workflows, data, outcomes, permissions or operability.

The miniature Construction OS principle is mandatory. We will not leave entire future product domains as empty promises. We will build a useful first version of each major capability, while distinguishing its initial operational depth from its future advanced depth.

“Miniature” does not mean full advanced implementation of every future capability. Each major domain must have:
- A genuinely useful initial capability, not merely a placeholder screen or inert button.
- A coherent data model and clear relationship to the authoritative project and organisation records.
- A defined workflow, permissions and expected outcome.
- A documented extension path to its advanced version.
- Accurate disclosure of limitations where the initial capability is bounded or not yet enabled.

Advanced depth may follow pilot evidence. A domain is not complete merely because it appears in navigation or has a visual prototype.

## 2. Unified eight-checkpoint roadmap

Use exactly these checkpoint numbers and names for all future BuildFlow reporting and execution.

### 1. Application foundation, security and environments
Authentication, profiles, organisation membership, RBAC, RLS/tenant isolation, internal/external boundaries, Development/Preview/Production separation, schema and migrations, CI/CD, audit controls, secrets and recovery foundations.

The existing baseline is accepted. Do not repeat broad foundation audits unless a verified defect or release-blocking workflow impact exists.

### 2. Core construction modules and operational capabilities
Every major construction business function must have a useful initial capability:
- Dashboard and management reporting.
- CRM, clients and projects.
- Tasks, programmes and scheduling.
- BOQ, estimates and budgets.
- Procurement, suppliers and purchase orders.
- Inventory, materials and deliveries.
- Finance, invoices, payments and cost control.
- Site diaries, progress and daily reporting.
- Risk, quality, safety and inspections.
- Equipment, labour, HR and workshop.
- Documents and communications.
- Client Portal and controlled project sharing.

Essential actions must work; records must validate and persist; permissions and outputs must be correct; unsupported or inactive controls must not mislead users.

### 3. Integrated construction workflows and project control
Connect the modules into one system:
- Enquiry → client → project.
- Project → BOQ, budget and programme.
- Procurement request → approval → order → receipt.
- Receipt → inventory → material issue.
- Site activities → progress and resource utilisation.
- Variations → revised contract values and cost forecasts.
- Finance → commitments, actual costs and reporting.
- Project activity → management and authorised client updates.

Users should not need duplicate entry, and related modules must not produce inconsistent records or outcomes. Preserve source, project and responsible-user traceability.

### 4. Organisations, onboarding and commercial operations
Organisation registration/setup, admins and role assignment, project creation, invitations, external client access, settings, plan entitlements, usage boundaries, subscription foundations, customer onboarding and account support.

Tier prices and allocations remain provisional until commercially validated.

### 5. Integrations, VEA and construction intelligence
Email and notifications, Google Drive and relevant productivity integrations, WhatsApp/SMS where justified, secure payment and accounting integration foundations, VEA Executive Orchestrator, Projects/Finance/Operations intelligence, and initial forecasting/anomaly-detection foundations.

VEA must be authenticated, organisation-scoped, grounded and read-only, with human approval for actions. It must pass runtime acceptance or be excluded/disabled for the initial pilot. n8n remains deferred.

### 6. Digital construction, BIM and advanced field operations
Drawing/document registers, revisions and traceability, IFC model registration/viewing/property inspection, BCF issues and coordination, model-linked BOQ quantities and cost information, initial 4D schedule and 5D cost relationships, mobile-friendly site reporting, geotagged photos/evidence, offline capture/synchronisation foundations, labour/equipment utilisation, material demand and supplier performance, and feasible drone/GPS/telematics integration foundations.

BIM database uploads and persistence remain gated on isolated Development migration and storage/RLS acceptance. BIM is an integration-plus-viewer capability, not a BIM authoring competitor.

### 7. Comprehensive QA, release readiness and operational reliability
Authenticated UAT for internal roles and external clients; end-to-end workflow acceptance; tenant and permission denial tests; data-integrity and financial-calculation tests; BIM/integration acceptance where enabled; backup/restore demonstration; monitoring, error handling and incident procedures; performance, responsive usability and accessibility; documentation, support and known limitations; Production migration, deployment and rollback controls.

No unresolved critical security, tenant-isolation, financial-integrity or data-loss defects may remain at release.

### 8. Controlled pilot, market validation and expansion
Pilot organisation selection, project/user onboarding, supervised connected workflow use, usage/adoption measurement, customer feedback/support, willingness-to-pay and pricing validation, workflow improvement and defect prioritisation, expansion decisions for advanced capabilities, and controlled transition from pilot to commercial launch.

Real pilot usage and evidence must guide expansion.

## 3. Product-wide non-conflict rules

1. One authoritative source of truth for each project, BOQ item, purchase order, invoice, material movement, site record and other business entity. Other modules reference it rather than duplicate it.
2. Organisation, project, responsible-user and parent-record relationships remain consistent.
3. Approval logic is consistent; no module bypasses another module's approval controls.
4. BOQ, commitments, variations, actual costs and forecasts reconcile. Dashboards and reports use the same definitions.
5. Role permissions remain consistent across all module access paths.
6. Integrations and VEA respect BuildFlow identity, permissions and system-of-record rules.
7. Initial capabilities are extensible without replacing entire workflows to add advanced depth.
8. Unsupported, deferred or disabled features communicate their limitations accurately.

## 4. Delivery and evidence rules

Classify every capability separately as:
- **Implemented:** the capability exists in code/application.
- **Operationally accepted:** the intended user has completed the workflow and evidence exists.
- **Market validated:** real construction customers have used it and its value has been assessed.

Do not equate a successful build or Preview with operational acceptance or market readiness.

Use parallel-cum-sequential execution: independent workstreams may progress concurrently, while dependencies and acceptance gates remain sequential. Finish connected workflows and release evidence; do not restart completed work without a verified reason. Do not invent test evidence, customer demand, prices or delivery status.

## 5. Immediate delivery priorities

1. Safely reconcile the unified candidate against `main`; inspect exact heads and diffs, resolve conflicts in a controlled release path, and verify the main-targeted candidate before any merge.
2. Complete authenticated core workflow UAT.
3. Complete tenant, role and external-client boundary tests.
4. Demonstrate protected backup and restoration in an isolated target.
5. Complete VEA runtime acceptance or explicitly exclude it from the first pilot.
6. Verify Production configuration and release readiness.
7. In parallel, close useful initial-capability gaps in construction modules; connect project, procurement, site and finance workflows; complete onboarding/commercial foundations; continue BIM and connected-information development; prepare essential integration adapters; and begin customer discovery/pilot shortlisting.

## 6. Current release boundaries

- Keep the unified Preview candidate and its existing BIM dependency chain intact while reconciling it safely with `main`.
- Do not force-merge a diverged branch or retarget a stacked PR as a shortcut.
- Do not apply BIM DDL or Storage policy changes to BuildFlow Main as a substitute for isolated Development.
- Do not enable external-client sharing before authenticated allowed/denied tests pass.
- Do not describe VEA or external providers as operationally connected without authenticated runtime evidence.
- Keep payment activation gated on sandbox, signed callback, idempotency, reconciliation and reversal tests.
- Do not upgrade Supabase, create paid branches/projects, or incur recurring charges without a separate cost decision.
- Keep n8n deferred.
- No Production migration, deployment or release promotion occurs unless the relevant release gates pass and the exact impact/target is verified.

