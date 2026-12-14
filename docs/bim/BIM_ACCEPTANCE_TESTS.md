# BuildFlow BIM — MVP acceptance tests

These are release acceptance criteria, not a statement that the tests have already passed. Execute each gate in the authorised development environment with controlled test accounts and IFC fixtures. Never use real client models for cross-tenant tests.

## Gate A — Foundation, permissions and storage

| ID | Scenario | Expected result |
|---|---|---|
| BIM-A01 | Admin and Organisation Admin open the BIM workspace | Only models in their active organisation and accessible projects are visible. |
| BIM-A02 | Project Manager opens the BIM workspace | Can view, register and upload models only for accessible projects. |
| BIM-A03 | Site Manager opens the BIM workspace | Can view models and use approved coordination/progress capabilities; cannot administer model records or upload unless separately granted. |
| BIM-A04 | Finance User opens the BIM workspace | Can view models and approved commercial links; cannot upload or alter design issues. |
| BIM-A05 | External client account calls BIM tables directly | Denied by default; no internal organisation membership is inferred. |
| BIM-A06 | User from Organisation A requests Organisation B model ID | RLS returns no record and storage download is denied. |
| BIM-A07 | User has organisation membership but no project membership where project membership is enforced | Project access is denied unless an authorised project-manager permission applies. |
| BIM-A08 | Upload a file outside the allowed path structure | Storage policy rejects the operation. |
| BIM-A09 | Upload IFC over the configured size limit | Application and storage reject it; no public object is created. |
| BIM-A10 | Attempt anonymous or public bucket access | Denied; BIM bucket remains private. |
| BIM-A11 | Inspect existing project-documents bucket and policies | No change to existing document access or client sharing behaviour. |
| BIM-A12 | Insert/update/delete a human-authored BIM record | Existing business audit event function records the operation, actor, target and project reference. |
| BIM-A13 | A second authorised project user reads a schedule link created by another user | The link is visible to all users with the required BIM and schedule permissions for that same project; visibility is not limited to its creator. |
| BIM-A14 | Attempt to overwrite or delete an uploaded IFC source or stored Fragments derivative | The original source and saved revision artifacts cannot be overwritten or deleted by ordinary authenticated users. |
| BIM-A15 | Set a model's current revision to a version belonging to another model in the same project | The database rejects the cross-model reference. |

## Gate B — IFC viewer and model information

Use representative, legally usable test fixtures: a small architectural IFC, a structural IFC, an MEP IFC and one federated model. Record file size, schema version, conversion time, browser memory and load time.

| ID | Scenario | Expected result |
|---|---|---|
| BIM-B01 | Upload supported IFC4.3 fixture | Original source is preserved and model version is registered. |
| BIM-B02 | Upload supported IFC4 and IFC2x3 fixtures | Compatibility outcome is recorded; unsupported entities are reported rather than silently discarded. |
| BIM-B03 | Convert IFC to Fragments | Processing status progresses through queued, processing and ready; errors are visible and retryable. |
| BIM-B04 | Reopen a processed model | Viewer loads the stored Fragments derivative without repeating IFC conversion. |
| BIM-B05 | Select a wall, door, beam and MEP component | Correct IFC GlobalId, IFC class and available properties are displayed. |
| BIM-B06 | Navigate storeys and component hierarchy | Component selection is consistent with the loaded model. |
| BIM-B07 | Hide/isolate components and reset view | Visual state changes correctly and can be reset. |
| BIM-B08 | Open two discipline models together | Federated display is stable; model identity and source revisions remain distinguishable. |
| BIM-B09 | Open a large model on a mid-range laptop | Performance remains within the agreed benchmark; no unbounded memory growth or browser crash. |
| BIM-B10 | Close model/workspace | WebGL resources, workers and model buffers are disposed. |

## Gate C — Connected construction workflow

| ID | Scenario | Expected result |
|---|---|---|
| BIM-C01 | Extract quantities from model elements | Quantity, unit, source element and model revision are traceable. |
| BIM-C02 | Suggest model-to-BOQ matches | Suggestions are labelled as unapproved; no BOQ commercial value is changed automatically. |
| BIM-C03 | Quantity surveyor reviews and approves a mapping | Approval actor/time and measurement basis are retained; existing BOQ remains the commercial record. |
| BIM-C04 | Compare model quantity with BOQ quantity | Difference and percentage variance are calculated with units and rounding rules shown. |
| BIM-C05 | Link elements to schedule activities | Links point to existing activities in the same organisation and project. |
| BIM-C06 | Record planned and actual physical progress | Progress is dated, attributed and linked to the relevant model element and project. |
| BIM-C07 | Change model revision | Previous revision remains available; changed components are identified before downstream records are updated. |
| BIM-C08 | Create a design issue and discussion comment from a selected model element | Issue, element GlobalId, model version, author, status and comment history remain linked to the correct project. |
| BIM-C09 | Inspect procurement impact | Model-derived requirements are proposed against existing procurement records; no duplicate procurement ledger is created. |
| BIM-C10 | Inspect cost impact | Existing BuildFlow cost-control records remain the financial source of truth. |
| BIM-C11 | Import BCF 2.1 and BCF 3.0 packages and export BCF 3.0 | Topics, GUIDs, viewpoints, selected IFC GlobalIds, comments and source author metadata round-trip without cross-project leakage or duplicate records. |

## Gate D — Pilot acceptance

A pilot user who has not built the feature must be able to:
1. Open a real project with the correct role.
2. Upload a supported IFC file.
3. View the model and inspect selected components.
4. Review extracted quantities.
5. Map at least one model quantity to an existing BOQ item and approve it.
6. Link model elements to programme activities.
7. Record physical progress and see a planned-versus-actual variance.
8. Identify the model revision and source of every reported figure.
9. Confirm that another organisation cannot access the model.

The pilot passes only when the workflow uses real, permission-scoped project records rather than demonstration-only data and when the user can explain how the figures were derived.

## Non-negotiable controls

- Original IFC files are immutable; revisions create new version records.
- Model quantities are not automatically treated as contractual or payable BOQ quantities.
- No automatic changes to approved BOQ, budget, procurement or schedule records.
- VEA remains read-only for this release; human approval is required for consequential actions.
- Unsupported IFC entities and processing errors are visible.
- Every business record is scoped by organisation and project.


## Quantity preview acceptance — added 14 December 2026

| ID | Test | Expected result |
|---|---|---|
| BIM-A16 | Load an IFC revision containing Qto property sets and inspect the quantity preview | Element counts, IFC classes, GlobalIds, quantity-set names, values and available units are displayed against the selected model revision. |
| BIM-A17 | Load a model with more than 10,000 geometry-bearing elements | The browser scans no more than the configured preview limit, reports the total and scanned counts, and clearly labels the result as partial. |
| BIM-A18 | Inspect the quantity preview and compare the BOQ, budget, procurement and cost records before/after | Preview performs no database writes and does not change BOQ quantities, rates, costs, procurement or inventory. |
| BIM-A19 | Load an IFC with no exported quantity sets | The viewer remains usable and clearly reports that no supported quantity sets were found; geometry is not presented as a measured BOQ quantity. |


| BIM-A20 | User A uploads an IFC model; authorised User B with bim.view and bim.upload opens it and generates the reusable Fragments derivative | User B can process and save the derivative within the same project; the original uploader and source-file metadata remain immutable. |
| BIM-A21 | User C has bim.view but not bim.upload and opens a source IFC without a saved derivative | User C can still view the source in the browser; derivative persistence is denied and the UI reports that the reusable copy could not be saved. |

| BIM-A22 | A second authorised BIM uploader attempts to mark another user's initial upload as upload_failed | The database rejects the state change; only the original uploader can complete or fail the initial source upload. |

| BIM-A23 | Open the BIM workspace without opening a model, then open a model | The workspace/register loads without eagerly downloading the heavy 3D engine; the viewer engine is loaded only when a model is opened. |


## Trusted extraction and BOQ mapping acceptance — added 14 December 2026

| ID | Test | Expected result |
|---|---|---|
| BIM-C12 | Submit a browser-preview quantity payload as if it were trusted extraction output | Server rejects it as a trusted extraction; browser data remains preview-only. |
| BIM-C13 | Process a source IFC through the trusted worker | Manifest records source SHA-256, model/version, organisation/project, parser and rules versions, actor/requester, timestamps, counts, warnings and completion/partial status. |
| BIM-C14 | Retry an identical extraction request | Processing is idempotent for the same model version, source hash and parser/rules versions; no duplicate element/quantity rows are created. |
| BIM-C15 | Attempt to write an element or extraction run across organisations, projects or model versions | Database/server-side checks reject the mismatch. |
| BIM-C16 | Extract a quantity with no resolvable unit or incompatible measurement dimension | Raw evidence is retained and visibly flagged; it is not eligible for a unit comparison or BOQ mapping approval. |
| BIM-C17 | Approve a suggested BIM-to-BOQ mapping | Approval records reviewer, time, extraction run, source revision and measurement basis; it does not silently update `boq_items`, budget, cost or procurement. |
| BIM-C18 | A new IFC revision changes a mapped element quantity | Existing mapping approval and prior extraction remain immutable; affected mapping is flagged for review. |


## BIM-to-BOQ suggestion preview — 14 December 2026

| ID | Test | Expected result |
|---|---|---|
| BIM-C19 | Load a model quantity preview with matching project BOQ records | The workspace shows candidate links from the selected project's BOQ only; no other project's BOQ items are considered. |
| BIM-C20 | Compare supported equivalent units (for example mm² to m²) | The preview converts using an explicit dimensional factor and displays the BOQ comparison unit. |
| BIM-C21 | Compare unlike dimensions (for example m to m²) | No candidate is generated. |
| BIM-C22 | Supply an unknown or missing unit | No comparable quantity or candidate is generated; the unit is not inferred. |
| BIM-C23 | Review candidate similarity/confidence | Confidence is advisory, reasons are visible in the underlying proposal engine, and no candidate is automatically approved. |
| BIM-C24 | Run the automated mapping safety tests | Compatible conversion, incompatible dimensions, unknown units, source BOQ immutability and non-matching descriptions are tested in CI. |
| BIM-C25 | Inspect the BOQ before and after preview generation | The preview creates no database records and does not change BOQ quantity, unit, rate, total or status. |

**Current implementation boundary:** BIM-C19–C25 are implemented as a read-only UI and pure matching utility with automated safety tests. Persistent extraction manifests, element-level provenance, saved mapping proposals and authorised approval remain blocked on the reviewed schema and authenticated database acceptance.


## Trusted processing and schedule-link preview — 14 December 2026

| ID | Test | Expected result |
|---|---|---|
| BIM-C26 | Open an IFC source in the browser viewer | The source is converted in the current browser session only. No Fragments derivative is uploaded and no processing state is changed by the browser. |
| BIM-C27 | Inspect the source IFC after browser preview | Original source object and version metadata remain unchanged and immutable. |
| BIM-C28 | Inspect authenticated database privileges for processing fields | Authenticated users cannot update processing status, processing errors, processed timestamps or derivative storage paths. |
| BIM-C29 | Inspect authenticated storage write policy | An authenticated user can upload only the original source object for a version they uploaded; derivative writes are reserved for the trusted service worker. |
| BIM-C30 | Review the BIM-to-schedule panel | Candidate links use only schedule activities belonging to the selected model's project. |
| BIM-C31 | Compare model and schedule descriptions | The preview ranks conservative textual matches and shows shared terms; unrelated descriptions do not produce a forced link. |
| BIM-C32 | Inspect schedule after preview generation | No schedule activity dates, status, dependencies or progress values are changed. |
| BIM-C33 | Inspect schedule candidate records | The preview creates no database records. Persisted links require migration, authenticated RLS tests and an approved user action. |
| BIM-C34 | Attempt to approve a BIM-to-BOQ link using a normal browser update | Approval is denied; approved_by must be set by a dedicated authority-checked approval RPC. |

**Current boundary:** the browser viewer is deliberately local-only for IFC conversion and quantity previews. A trusted processor still needs implementation, parser fixture tests, extraction provenance persistence and an authenticated service-role deployment. No database migration or Edge Function deployment has been performed.
