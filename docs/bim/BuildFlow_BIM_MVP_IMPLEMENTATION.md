# BuildFlow BIM — MVP implementation specification

**Status:** Adopted product direction; implementation workstream opened  
**Primary roadmap checkpoint:** Checkpoint 4 — Digital Construction and BIM  
**Delivery method:** Parallel-cum-sequential; no foundation re-audit and no production deployment

## 1. Product decision

BuildFlow BIM is an integration-and-viewer capability, not a BIM authoring competitor. It will accept open IFC exchange models from established authoring systems, provide an embedded browser viewer, organise model information and connect model components to BuildFlow's existing project, BOQ, cost, procurement, schedule, site-progress, document and VEA workflows.

Target market: Zimbabwe and Southern Africa first, using international openBIM standards so the product can expand beyond the region.

The first marketable release must support:
1. Secure project BIM workspace and model register.
2. IFC model upload and version history.
3. Embedded 3D model viewer and component/property inspection.
4. Basic model component and quantity extraction.
5. Human-reviewed model-to-BOQ mapping.
6. Basic design issue registration and BCF exchange.
7. Model-to-schedule links.
8. Model-linked planned/actual progress records.
9. Project cost/procurement connections using existing BuildFlow records.
10. Tenant-scoped access, auditability and controlled external sharing.

No model upload is enabled until the additive schema and private storage bucket are installed. No existing project-document bucket policy is weakened.

## 2. Technology decision

### Viewer

Preferred: **That Open Engine** (packages: @thatopen/components, @thatopen/fragments, three, and web-ifc where required). The upstream project describes the engine as MIT-licensed and suitable for commercial embedding. The engine provides IFC loading, Fragments conversion, 3D viewing and model interaction.

Documentation:
- https://docs.thatopen.com/Tutorials/Components/Core/IfcLoader
- https://docs.thatopen.com/Tutorials/Components/Core/FragmentsManager
- https://docs.thatopen.com/components/getting-started
- https://thatopen.com/bim-software-open-source/engine/

### Processing pattern

Do not re-parse large IFC files on every viewer session. Convert an IFC source once to the engine's Fragments format, store the derived .frag file alongside the immutable original IFC, and load the optimised derivative on subsequent views. The conversion job must be asynchronous and report queued/processing/ready/failed states.

For the first prototype, evaluate browser-side conversion with small representative IFC files. Before production, benchmark a server-side/background conversion path for larger files and decide whether conversion runs in a controlled worker or an authorised client session. Never send service-role credentials to the browser.

### Exchange standards

- IFC 4.3 as the target exchange standard; retain practical compatibility testing for IFC4 and IFC2x3.
- BCF for model-linked issue exchange.
- IDS for information-delivery requirements and automated model validation.
- Preserve source files and source application/revision metadata.

### Storage constraints

The initial storage proposal uses a private bim-models bucket with a 50 MB per-file cap, aligned to the current Free-plan operating constraint pending confirmation against project-wide storage limits. The cap is configurable and must not be presented as the final enterprise limit. IFCZIP and native authoring formats are deferred from the first upload increment.

## 3. Architecture

1. **Source systems:** Revit, Archicad, Tekla and other tools export IFC; issues may be exchanged using BCF.
2. **Ingestion:** validate extension/size, register model/version, preserve original file, process asynchronously.
3. **Viewer:** That Open Engine loads derived Fragments; component selection, property inspection, hierarchy and saved viewpoints follow.
4. **Structured BIM domain:** model metadata, versions, elements, properties, quantities, issues and links.
5. **Operational integration:** link to existing projects, boq_items, schedule_activities, purchase_requests, project_costs, site_diaries and document records. Do not create duplicate operational ledgers.
6. **VEA:** read-only analysis with source attribution and explicit distinction between verified values, user-entered data, calculations and AI estimates.

## 4. Data-domain proposal

The full additive SQL proposal is in docs/bim/BIM_SCHEMA_PROPOSAL.sql. It covers:
- bim_models
- bim_model_versions
- bim_elements
- bim_issues
- bim_issue_comments
- bim_element_boq_links
- bim_element_schedule_links
- bim_progress_records
- private storage bucket and object policies
- BIM-specific permission keys and role defaults

All tables are organisation- and project-scoped, with composite project foreign keys. All exposed tables have RLS. The browser cannot write extracted element records; those are reserved for a future trusted processing worker. The proposal is not applied to Supabase.

### Existing integrations confirmed

The live BuildFlow Main schema already contains project, BOQ, procurement, cost, schedule, site diary, document and VEA tables. The BIM workstream must reuse them. Existing project-documents storage remains private and unchanged.

## 5. MVP upload increment

The first upload increment accepts IFC files only, capped at 50 MB, and records model name, project, discipline, source application, original filename, version, file size and storage path. Original IFC is immutable. Revisions create new version records; they do not overwrite prior source files.

The application validates file extension and size for usability. Supabase RLS and private storage policies independently enforce authorisation and project scope.

The viewer is a separate next increment; the register must never claim a model is viewable until the conversion and viewer path has passed browser tests.

## 6. Permission design

Proposed keys:
- bim.view: read model registers, versions, properties and approved links.
- bim.manage: create/update/archive model records and manage revisions.
- bim.upload: upload IFC source versions.
- bim.coordinate: create/update model-linked design issues.
- bim.commercial: manage model-to-BOQ/commercial links.
- bim.progress: manage model-linked progress records.

Initial role defaults:
- Admin and Organisation Admin: all BIM permissions.
- Project Manager: all BIM permissions.
- Site Manager: view, coordinate and progress.
- Finance User: view and commercial.
- External clients: no BIM access by default; explicit project-level sharing must be designed and tested separately.

The permission matrix must be checked against actual role records before migration execution. Do not infer authority from user-editable profile metadata.

## 7. Release gates

- **Gate A — Foundation:** schema, RLS, storage, tenant-isolation tests and role-permission tests pass.
- **Gate B — Viewer:** representative IFC files load; model selection/property inspection works; large-file and browser-memory behaviour is measured.
- **Gate C — Connected workflow:** model quantities map to BOQ under human approval; schedule links and progress records are project-scoped; audit history is retained.
- **Gate D — Market pilot:** a contractor/consultant can complete an end-to-end model-to-BOQ-to-progress workflow with no sample-data dependency.

## 8. Delivery sequencing

Parallel work:
- data architecture and security policy design;
- viewer/library evaluation;
- workspace UX and model-register development;
- BOQ/schedule/progress integration mapping;
- test model and acceptance scenario preparation.

Sequential dependencies:
1. Approve schema proposal and create a proper timestamped migration with Supabase CLI.
2. Apply only to the authorised development environment after confirming isolation and backup.
3. Verify RLS and private storage policies.
4. Enable upload/register workflow.
5. Add viewer dependencies with a regenerated npm lockfile.
6. Implement and test IFC-to-Fragments conversion and browser viewer.
7. Connect quantities, BOQ, schedule and progress.
8. Add BCF/IDS and VEA analysis.

No Production migration, merge or deployment is included in this workstream without separate explicit approval.
