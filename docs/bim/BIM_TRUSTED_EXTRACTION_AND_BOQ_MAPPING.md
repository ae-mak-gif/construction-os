# BuildFlow BIM — trusted extraction and BOQ mapping design

**Status:** implementation contract for the next BIM increment; not a claim that persistence or commercial approval is already live.  
**Applies to:** Checkpoint 4, with dependencies on the reviewed BIM schema, controlled processing, and existing BOQ/schedule workflows.

## 1. Trust boundary

The current browser quantity preview is untrusted, ephemeral evidence. A browser user can alter client code, requests, model data or submitted values. Therefore:

- Never treat browser-extracted quantities as authoritative or trusted persisted measurements.
- Never allow the browser to write directly to `bim_elements` or to alter BOQ, cost, procurement, inventory or schedule source records using extracted values.
- The browser may display a preview and submit a request to start processing. It may not certify the result.
- The original IFC upload remains immutable. Every extraction is tied to a specific immutable model version and source-file hash.
- No service-role key or privileged database credential is ever shipped to the browser.

## 2. Recommended processing architecture

1. An authorised project user uploads an IFC source revision through the existing private storage path.
2. The application records the source version and queues processing through a server-controlled entry point.
3. A trusted worker downloads the exact source object, verifies its SHA-256 hash and extracts IFC entities, property sets, quantities and relationships using a pinned parser/engine version.
4. The worker writes element/quantity rows through a narrowly scoped server-side persistence path. The worker must independently verify the model version, organisation, project and storage path before writing.
5. The worker records a processing manifest and outcome. A failed or partial run remains visibly failed/partial; it must not be labelled complete.
6. The application reads persisted results through normal authenticated, organisation/project-scoped RLS.
7. A user reviews measurement coverage and unit quality before creating BOQ mapping proposals.

**MVP implementation choice:** keep the browser preview as an immediate visual aid; design trusted extraction as an asynchronous, retryable worker. Do not make browser-side full extraction the source of truth. A controlled worker can be implemented using an existing supported server runtime/queue when the schema and hosting constraints are cleared; do not add a new paid service or workflow platform by default.

## 3. Required provenance on every extraction run

Persist a run-level manifest with:

- `organization_id`, `project_id`, `model_id`, `model_version_id`.
- SHA-256 of the exact immutable IFC source object.
- Original filename, byte size, IFC schema and source application where known.
- Parser/engine name and exact version; extraction code/version identifier.
- Requested and completed timestamps, actor/requester, worker identity and status.
- Total discovered elements, extracted elements, skipped elements, failed elements and whether the result is partial.
- Warnings, unsupported entity/property counts and a stable error code for failures.
- Unit-system metadata and the normalisation rules/version used.

Persist element-level records with the IFC GlobalId, IFC class, source model version, source property/quantity set, quantity name, raw value, raw unit/reference and normalised value/unit only when conversion is unambiguous. Preserve raw values; never replace them with converted values.

## 4. Unit and measurement rules

- A quantity without a resolvable unit is retained as raw evidence but is ineligible for automatic matching or variance calculation.
- Do not infer a unit from a BOQ line description or project defaults.
- Convert only through a versioned, explicit unit-conversion table with dimensional compatibility checks.
- Never compare length with area, area with volume, mass with count, or unlike measurement bases.
- Distinguish gross/net quantities, measured quantities, counts, and derived/calculated quantities.
- Retain precision and rounding policy; show the raw source value and the normalised value together.
- Flag duplicate GlobalIds, missing GlobalIds, duplicate quantity names, unsupported values and ambiguous unit references for review.

## 5. Idempotency, revisions and integrity

- A processing request is idempotent for the same model version, source hash, parser version and extraction rules version.
- Reprocessing creates a new immutable run record; it does not silently overwrite prior run evidence.
- A source file change always creates a new model version; it never edits an existing version in place.
- Composite foreign keys and server-side checks must bind every element, quantity, mapping and link to the same organisation, project, model and model version.
- Failed runs preserve their diagnostic manifest but do not publish partial results as a complete extraction.
- A worker retry must not create duplicate element/quantity rows. Use stable source keys and unique constraints for the exact version/run scope.

## 6. Human-reviewed BIM-to-BOQ workflow

1. Generate candidate mappings from IFC class, descriptions, property names, measurement basis, unit compatibility and optional user-maintained mapping rules.
2. Show candidate confidence and the reasons for the suggestion. Confidence is advisory, not approval.
3. Display source model/version, GlobalId, quantity set/name, raw and normalised quantity/unit, BOQ item, BOQ unit, BOQ quantity and variance.
4. Require an authorised Quantity Surveyor or configured commercial approver to accept, reject or defer each proposal.
5. On approval, persist the mapping decision, approver, timestamp, source extraction run, selected BOQ item and measurement basis.
6. Approval creates or updates only the BIM-to-BOQ relationship/proposal record. It does **not** silently change the authoritative `boq_items` quantity, rate, amount, budget or contract value.
7. If the user wants a BOQ revision, route it through the existing BOQ amendment and approval workflow. The source BOQ audit trail remains authoritative.
8. A later IFC revision marks affected mappings as requiring review; it does not erase historical approvals or rewrite prior quantities.

## 7. Cross-workflow contracts

- `boq_items` remains the authoritative commercial BOQ.
- `schedule_activities` remains the authoritative programme.
- Existing site diaries/inspections remain the evidence of work performed.
- Procurement requests/orders/receipts and inventory movements remain owned by their existing modules.
- Finance/cost control remains authoritative for budgets, commitments, actual costs, invoices and payments.
- BIM stores model provenance, element identity, extraction evidence, mapping decisions and model links only.
- VEA may read authorised BIM and linked source records; it remains read-only and must report source revision, extraction run, coverage and uncertainty.

## 8. Security and acceptance requirements

Before trusted extraction is enabled:

- Verify the production Supabase project reference is different from the intended Development target; do not infer this from masked variables.
- Reconcile migration history and generate the migration using the Supabase CLI.
- Apply the reviewed schema only to the confirmed Development target with explicit approval.
- Prove cross-tenant, cross-project and wrong-version writes are rejected.
- Prove a normal authenticated user cannot forge a completed extraction run or write trusted element rows.
- Prove a worker cannot write to a different organisation/project or a source hash that does not match the immutable object.
- Prove a retry is idempotent and a failed run is not published as complete.
- Prove a BOQ mapping approval does not alter `boq_items` or create commercial/procurement records.
- Test with licensed IFC fixtures covering IFC2x3, IFC4 and IFC4.3, quantities with units, missing units, duplicate IDs and unsupported quantity types.

## 9. Delivery sequence

1. Keep the existing bounded browser preview read-only.
2. Finalise the run/element/quantity/mapping schema as a reviewed migration proposal.
3. Confirm environment isolation and migration history; create the proper CLI-generated migration.
4. Apply only to authorised Development and run negative security tests.
5. Implement the worker and idempotent persistence path.
6. Implement the human review queue and BOQ comparison UI.
7. Add schedule/progress links, then procurement/cost visibility.
8. Add read-only VEA summaries after the source records and provenance are accepted.

**Release rule:** until all gates pass, label extracted values as preview/proposed/unverified and keep commercial side effects disabled.
