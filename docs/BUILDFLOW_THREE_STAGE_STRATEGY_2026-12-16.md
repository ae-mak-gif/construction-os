# BuildFlow Three-Stage Product and Market Strategy

**Adopted strategy date:** 16 December 2026  
**Product:** BuildFlow Construction OS  
**Repository:** `ae-mak-gif/construction-os`  
**Companion governing document:** `docs/BUILDFLOW_PRODUCT_DOCTRINE_2026-12-16.md`

This strategy governs BuildFlow's business and product journey from market validation through MVP completion to controlled pilot and expansion. It complements, and does not replace, the adopted product doctrine, exact eight-checkpoint roadmap, execution registers or release controls.

## 1. Strategic ambition

BuildFlow is being developed as a connected Construction Operating System for construction businesses, initially focused on Zimbabwe and Southern Africa, with an architecture and product direction capable of progressive international expansion.

The initial commercial proposition is:

> Control project progress, costs, procurement and site-to-office reporting through one connected platform.

The product must be useful to real construction businesses, not merely a dashboard or a collection of disconnected modules.

## 2. The three strategic stages

### Stage 1 — Product and market validation

**Objective:** Establish the customer, problem, market, product proposition and commercial opportunity while avoiding unnecessary feature development.

Initial geographic sequence:
1. Zimbabwe.
2. Southern Africa.
3. Wider Africa.
4. International markets progressively.

Initial customer focus:
- SME and established building and civil engineering contractors.
- Specialist subcontractors.
- Construction project-management businesses.
- Property developers and other relevant project participants.

Customer problems to validate include fragmented project and financial information, weak cost visibility, uncontrolled procurement and variations, inconsistent site reporting, poor site-to-office coordination, document fragmentation and limited management visibility across projects.

Stage 1 work:
- Conduct customer discovery with contractors and construction professionals.
- Map existing construction workflows and current tools.
- Research local and regional competitors and substitutes.
- Identify essential workflows, adoption barriers and practical integration needs.
- Validate the initial commercial proposition and willingness to pay.
- Define provisional subscription tiers and entitlements.

Pricing and tier allocations are not final. They must be validated against customer size, project/user limits, functionality, storage, support, onboarding and any AI or integration consumption.

**Stage 1 outputs:** target customer definition, validated problem statements, competitor positioning, product proposition, prioritised MVP scope, preliminary subscription model and customer-discovery evidence.

Stage 1 research continues during Stages 2 and 3; product development must not wait for perfect research.

### Stage 2 — MVP completion and market readiness

**Objective:** Turn the existing BuildFlow work into one coherent, secure, operational and commercially usable first-market Construction OS.

This is the principal execution focus at the current stage. Do not restart the project or repeat completed foundation work.

The Miniature Construction OS principle is mandatory:
- Every major future product domain must have a genuinely useful initial capability, not just a placeholder screen or inert control.
- Each capability must have a coherent data model, authoritative records, workflow, permissions and expected outcome.
- Initial operational depth must be distinguished from future advanced depth.
- Unsupported or deferred capabilities must disclose their limitations accurately.
- Advanced depth should be guided by pilot evidence.

Initial domain coverage includes:
- Organisation and project management.
- Dashboard and management reporting.
- CRM, clients and projects.
- Tasks, programmes and scheduling.
- BOQ, estimating and budgets.
- Procurement, suppliers, purchase orders and receipts.
- Inventory, materials and deliveries.
- Finance, invoices, payments and cost control.
- Site diaries, progress and daily reporting.
- Risk, quality, safety and inspections.
- Equipment, labour, HR and workshop.
- Documents, communications and controlled client access.
- Integrations, VEA and construction intelligence.
- BIM and connected project information.

The product must connect these domains into coherent workflows, including:
- Enquiry → client → project.
- Project → BOQ, budget and programme.
- Procurement request → approval → order → receipt.
- Receipt → inventory → material issue.
- Site activities → progress and resource utilisation.
- Variations → revised contract values and cost forecasts.
- Finance → commitments, actual costs and reporting.
- Project activity → management and authorised client updates.

BIM is an integration-plus-viewer capability, not a competing BIM authoring platform. Its first useful contribution includes IFC model registration/viewing, BCF coordination, model-linked quantities and progressive connections to BOQ, schedule, progress and cost. BIM persistence remains gated on a genuinely isolated Development target and authenticated RLS/storage acceptance.

VEA must be authenticated, organisation-scoped, grounded and read-only, with human approval for consequential actions. The current single-assistant implementation must pass runtime acceptance or be explicitly excluded from the initial pilot. Specialist orchestration remains paused until separately repaired and accepted. n8n remains deferred.

**Stage 2 outputs:** one coherent Preview candidate; useful initial capabilities across major product domains; connected workflows; authenticated UAT evidence; security and recovery evidence; release-ready operational documentation; and a controlled pilot onboarding pack.

### Stage 3 — Controlled market pilot, validation and expansion

**Objective:** Put BuildFlow into real construction businesses, measure customer value and establish a credible route to recurring revenue.

Initial pilot target: approximately 2–3 construction companies, each with a suitable real project and named sponsor. The pilot is supervised and controlled, not an unrestricted public launch.

Each pilot organisation should have:
- An organisation account and designated administrator.
- Project-specific users and permissions.
- A Project Manager, Site Manager and Finance contact as relevant.
- One or more agreed pilot projects.
- Onboarding, training, support and feedback arrangements.
- Explicit data boundaries and agreed workflows.

Internal roles include Organisation Admin, Project Manager, Finance User and Site Manager. External clients remain a separate access category and must not become internal organisation members merely to access shared project information.

Pilot workflow validation should cover the relevant customer journeys: project setup, BOQ and estimates, cost control, procurement, site reporting, progress, documents, management reporting and, where applicable, BIM and VEA.

Measure five dimensions:
1. **Adoption:** active users, usage frequency, projects and modules used.
2. **Operational value:** reporting time, visibility, coordination and reduced information fragmentation.
3. **Commercial value:** cost visibility, procurement control, financial reporting and administrative efficiency.
4. **Product quality:** defects, user friction, reliability, performance and missing workflows.
5. **Commercial validation:** willingness to continue, willingness to pay, preferred tiers and paid-feature demand.

Pilot feedback must be triaged into critical defects, essential workflow improvements, usability improvements, new customer requests and advanced capabilities that can wait.

**Stage 3 outputs:** 2–3 onboarded pilot companies, real projects using BuildFlow, measured adoption and customer value, prioritised product improvements, validated pricing assumptions, a paying-customer conversion plan and an evidence-led expansion roadmap.

## 3. Growth after the initial three stages

Following controlled pilot validation, BuildFlow progresses through:
- Customer retention and renewal.
- Repeatable onboarding and support.
- Validated subscription pricing and entitlement enforcement.
- Customer acquisition and sales operations.
- Geographic expansion from Zimbabwe into Southern Africa and other markets.
- Deeper product capabilities, integrations and construction intelligence.

This is the commercial growth lifecycle, not an additional development checkpoint. Commercial validation begins in Stage 1 and continues throughout.

## 4. How the governing sources of truth fit together

1. **Three-stage product and market strategy:** governs the overall business journey — Validate → Build and prepare → Pilot, validate and expand.
2. **Miniature Construction OS principle:** governs what product must be built — useful initial capability across every major domain, then progressive depth.
3. **Eight-checkpoint roadmap:** governs what must be delivered and evidenced, in its exact adopted sequence:
   1. Application foundation, security and environments.
   2. Core construction modules and operational capabilities.
   3. Integrated construction workflows and project control.
   4. Organisations, onboarding and commercial operations.
   5. Integrations, VEA and construction intelligence.
   6. Digital construction, BIM and advanced field operations.
   7. Comprehensive QA, release readiness and operational reliability.
   8. Controlled pilot, market validation and expansion.
4. **Revised delivery directive:** governs how work is executed — parallel-cum-sequential delivery, completion over repeated audits, and reopening completed work only for an absolute need or verified workflow impact.
5. **Three release gates:** govern release decisions — functional acceptance; security and operational assurance; controlled release and pilot acceptance.

The three-stage strategy and eight checkpoints are related but not interchangeable. The roadmap continues to govern product delivery throughout the pilot and subsequent expansion.

## 5. Execution methodology

- Use parallel-cum-sequential execution. Independent workstreams progress concurrently; dependencies and acceptance gates remain sequential.
- Continue market discovery and customer validation while completing the product.
- Prioritise connected workflows and demonstrable outcomes over isolated feature counts.
- Do not repeat completed foundation work without a verified defect or workflow impact.
- Classify capabilities separately as implemented, operationally accepted and market validated.
- Do not infer customer demand, pricing, operational acceptance or product readiness from a successful build.
- Keep the existing repository, Vercel project and authoritative Supabase project; do not rename or recreate them.
- Preserve the user's explicit approval boundaries: no PR merge, Production deployment, Production migration/restore, paid upgrade or new recurring service, or client-sharing activation without separate authorisation.
- Do not pause or delete BuildFlow Main or InsurAssist to free a Supabase project slot.
- Keep n8n deferred.

## 6. Current strategic position — 16 December 2026

- Stage 1: market and customer validation should continue in parallel; subscription prices and tier allocations remain provisional.
- Stage 2: principal execution focus. The existing unified Preview candidate is PR #42 in `ae-mak-gif/construction-os`; it remains Draft and unmerged. The latest documentation refresh Preview is READY. Application-code CI run #471 passed on the preceding candidate head.
- Stage 3: pilot preparation may proceed in parallel, but external pilot launch remains gated by authenticated UAT, role/tenant/client boundary tests, VEA runtime decision, BIM acceptance where enabled, protected backup and restore evidence, and all release gates.
- Current technical constraints include the Free Supabase plan's two-active-project limit, inactive `tishande-platform-dev`, no BIM migration in BuildFlow Main, and no evidence yet of a protected backup plus isolated restore rehearsal.

## 7. Definition of strategic success

BuildFlow succeeds when construction businesses can use one connected platform to manage project delivery, commercial control, procurement, site execution and project information; management can make better-informed decisions from reliable records; customers experience measurable operational value; and the business has a credible, repeatable route to recurring revenue.

The objective is not to complete checklists for their own sake. It is to deliver a useful, secure and commercially viable Construction OS, then deepen and scale it using real customer evidence.
