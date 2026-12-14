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

Preferred and now integrated in the viewer prototype: **That Open Engine**. Pinned dependencies are @thatopen/components 3.6.1, @thatopen/fragments 3.6.2, three 0.187.0 and web-ifc 0.0.81; @types/three 0.187.0 is a development dependency. The viewer uses the core components and fragments packages; components-front and point-cloud support are intentionally excluded from the first release.

Documentation:
- https://docs.thatopen.com/Tutorials/Components/Core/IfcLoader
- https://docs.thatopen.com/Tutorials/Components/Front/Highlighter
- https://docs.thatopen.com/Tutorials/Components/Core/FragmentsManager
- https://docs.thatopen.com/components/getting-started
- https://thatopen.com/bim-software-open-source/engine/

### Processing pattern

Do not re-parse large IFC files on every viewer session. The current MVP prototype converts the IFC to the engine's Fragments format in the authenticated browser, stores the derived .frag file in the same private BIM bucket, and loads that derivative on subsequent views. The original IFC remains preserved and immutable. Processing status and errors are recorded on the model version. The Fragments worker is bundled with the application and the web-ifc WASM path is configured by the engine package.

Browser-side conversion is an intentional first-release compromise, not the final large-model architecture. Benchmark representative models, browser memory and conversion time under the 50 MB source-file cap. If pilot models exceed safe browser limits, move conversion to a controlled background worker. Never send service-role credentials to the browser.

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

The embedded viewer prototype is now connected to the model register. It supports IFC-to-Fragments conversion, reuse of a stored Fragments derivative, element ray-picking/highlighting, a basic IFC property inspector, immutable revision upload/history and model-linked design issue registration with comments. It is not yet accepted for release until browser tests with representative IFC files, model-size benchmarks and tenant-isolation checks pass. The native BCFTopics component provides BCF 2.1/3.0 import and BCF 3.0 export, with BuildFlow issue GUIDs, comments, author metadata and model-element viewpoints mapped into the issue register. Acceptance still requires round-trip testing against external BIM applications.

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
5. Complete viewer package compatibility, browser rendering and model-size tests.
6. Add element extraction and persist structured component properties/quantities through a trusted processing path.
7. Connect quantities, BOQ, schedule and progress.
8. Complete BCF round-trip validation, add IDS information requirements, then VEA analysis.

No Production migration, merge or deployment is included in this workstream without separate explicit approval.


## 9. Viewer prototype status

The viewer prototype is implemented in src/components/bim/BIMModelViewer.tsx and connected to the project BIM workspace. The issue and discussion interface is implemented in src/components/bim/BIMIssuesPanel.tsx. It bundles the Fragments worker through the Vite asset pipeline, uses the engine's automatic web-ifc WASM configuration, loads source IFC files, creates and stores a reusable Fragments derivative, and provides click-based element inspection. The workspace supports model registration, immutable IFC revision uploads and selecting historical revisions.

Pinned runtime packages: @thatopen/components 3.6.1 (MIT), @thatopen/fragments 3.6.2 (MIT), three 0.187.0 (MIT), web-ifc 0.0.81 (MPL-2.0). The web-ifc licence notice must be included in distributed notices. The 3.6.x release line contains the upstream WebGL/WebGPU namespace fix; point-cloud support remains excluded, so components-front/potree-core are not installed.

The first Vercel Preview build and browser rendering test are still required before treating the viewer as accepted. A successful TypeScript/build check alone does not prove that a representative IFC model renders correctly.


## 9. Browser-side IFC quantity preview — 14 December 2026

The viewer now performs a bounded read-only quantity preview from the loaded Fragments model:

- Geometry-bearing IFC elements are read in batches of 200.
- The preview scans at most 10,000 elements per browser session and reports both total and scanned counts.
- It reads IFC GlobalIds, categories and imported property/quantity relations, including Qto sets where present.
- The UI shows class counts and sample quantity names/values/units.
- The result is a preview only. It is not persisted to BIM element records and cannot update BOQ, budget, procurement, inventory or costs.
- If the model contains geometry but no exported quantity sets, the UI reports that condition instead of estimating quantities from geometry.
- The preview is useful for confirming whether a design team's IFC export contains usable quantity data before enabling the commercial mapping workflow.

### Remaining extraction work

1. Confirm behaviour with representative IFC2x3, IFC4 and IFC4.3 models, including quantity sets and missing/inconsistent units.
2. Add unit normalisation and measurement-basis validation.
3. Design a trusted persistence path with explicit extraction provenance and model-version linkage.
4. Persist elements/quantities only after the database migration and authenticated role tests.
5. Present quantity suggestions for human review; never update approved BOQ values automatically.


## 10. BIM viewer loading and browser performance

The BIM workspace route is lazy-loaded, and the heavy That Open viewer component is now lazy-loaded separately. Opening the BIM workspace and reviewing the model register should not download the full 3D engine until a user opens a model. The Fragments worker remains a separate asset.

Acceptance must measure:
- BIM workspace entry without opening a model.
- First model open and cold-cache engine download.
- Warm-cache subsequent model open.
- IFC conversion time, Fragments reuse time and browser memory.
- Quantity preview scan time at 1,000, 5,000 and 10,000 elements.

The Vercel Preview build after the split confirmed the separation: BIMWorkspace is 39.54 KB (10.37 KB gzip), while BIMModelViewer is 5.25 MB (864.29 KB gzip); the Fragments worker remains 1.31 MB. The workspace chunk fell from 5.29 MB to 39.54 KB (about 99.3% smaller). The heavy viewer and worker are now requested only when a model is opened. First-model transfer, browser memory and conversion time still require representative-device testing.
