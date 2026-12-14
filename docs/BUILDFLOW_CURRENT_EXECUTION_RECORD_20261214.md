# BuildFlow current execution record — 14 December 2026

## 1. Governing direction

- BuildFlow's eight-checkpoint roadmap remains the source of truth.
- Active parallel implementation workstream: Checkpoint 4 — Digital construction, BIM and connected project information.
- Overall release-readiness work continues across Checkpoints 2, 3, 5 and 7. Implementation may be parallel; checkpoint acceptance remains sequential.
- Continue in the existing BuildFlow repository, existing Vercel project and sole Supabase project. Do not create another database, project or development branch.
- Continue BIM on the existing feature/buildflow-bim-viewer branch and Draft PR #40, stacked on BIM foundation PR #39. This branch already descends from the existing integration/first-market-mvp-workflows baseline.
- Keep n8n deferred. Do not merge Draft PRs, apply Production migrations or deploy Production without the applicable separate release approval.

## 2. Existing platform state

| Component | Current state |
|---|---|
| GitHub repository | ae-mak-gif/construction-os |
| Main integration baseline | integration/first-market-mvp-workflows |
| Existing BIM branch | feature/buildflow-bim-viewer |
| BIM foundation | Draft PR #39 |
| BIM viewer and coordination | Draft PR #40 |
| Vercel | Existing construction-os project; no new project created |
| Supabase | Sole BuildFlow Main project amqknbijdjpcapwkeyyh, eu-west-2 |
| Database migration ledger | 70 entries verified |
| BIM database objects | 0 BIM tables currently present |
| Supabase security advisor | Leaked-password protection warning remains; no new BIM security issue has been applied to the database |
| Production safety | No Production deployment or BIM migration performed; Production-to-Supabase endpoint isolation remains unproven |

## 3. BIM implementation status

### Implemented in code

- BIM workspace navigation and application route.
- Organisation/project-scoped model register and revision history.
- IFC-only source upload flow with a 50 MB initial file cap.
- That Open Engine viewer prototype with IFC-to-Fragments conversion.
- Private signed model viewing URLs and derivative persistence workflow.
- Model component selection and IFC property inspection.
- Bounded browser-side IFC quantity preview (10,000-element cap, batched reads, class counts and sample Qto values); explicitly preview-only with no BOQ/cost/procurement writes.
- Lazy-load the heavy 3D viewer separately so opening the BIM register does not eagerly download the viewer engine. Preview confirmed the workspace chunk fell from 5.29 MB to 39.54 KB (10.37 KB gzip); the viewer is a separate 5.25 MB chunk (864 KB gzip) and the worker is 1.31 MB.
- Model-linked design issue register and comments.
- BCF 2.1/3.0 import and BCF 3.0 export prototype.
- BIM schema proposal, integration register, acceptance tests and third-party notices.
- Existing BIM branches now have branch-scoped Preview Supabase URL and publishable-key configuration pointing to BuildFlow Main. Latest CI/Preview is being re-run after the quantity preview and configuration updates.

### Schema proposal corrections completed in code

- Register BIM permission keys in private.permission_catalog before inserting role defaults into private.role_permissions.
- Preserve existing permission overrides by using conflict-do-nothing for initial BIM permission defaults.
- Add column-level update grants to protect immutable organisation, project, model, source-file and uploader fields.
- Separate RLS transitions: only the original uploader can complete/fail the initial source upload; any authorised BIM uploader on the same project can process and store a Fragments derivative.
- Enforce model/version identity with composite foreign keys, including the current-version pointer.
- Enforce BOQ and schedule links to records in the same organisation and project.
- Remove creator-only filtering from schedule-link reads so all authorised project users can see shared links.
- Remove authenticated storage deletion policy so source IFC and saved revision derivatives are immutable to ordinary users.
- Include BCF metadata fields in the permitted issue-update columns.
- Add acceptance tests for cross-user schedule-link visibility, immutable model files and cross-model revision rejection.

### Not yet accepted

- BIM schema migration and private storage bucket are not installed.
- Authenticated role, tenant-isolation and storage positive/negative tests have not run.
- Real IFC2x3, IFC4 and IFC4.3 rendering and performance tests have not run.
- BCF import/export round-trip tests against external sample packages have not run.
- Trusted full component/quantity extraction and persistence are not yet accepted; the browser preview is implemented but does not write BIM element records.
- Human-reviewed model-to-BOQ mapping is not implemented/accepted.
- Model-to-schedule, model-linked site progress, procurement/cost connections and VEA BIM analysis remain follow-on work.

## 4. Cross-workflow coordination

The new register is docs/BUILDFLOW_CROSS_WORKFLOW_INTEGRATION_REGISTER.md.

Non-negotiable ownership:
- Projects own project identity and access.
- BOQ owns commercial quantities, units, rates and amounts.
- Schedule owns activities, dates, dependencies and baselines.
- Procurement owns requests, orders, receipts and suppliers.
- Inventory owns stock and movements.
- Finance/cost control owns budgets, commitments, actuals, invoices and payments.
- Site reporting owns site diaries, inspections and field evidence.
- BIM owns model metadata, source revisions, element references, viewpoints and extracted measurement provenance.
- VEA consumes authorised data read-only; it does not approve or write source records.
- Client portal remains separately permissioned; no BIM model sharing by default.

## 5. Existing BuildFlow workflow status

| Workstream | Current evidence/status | Next action |
|---|---|---|
| First market MVP integration — PR #35 | Draft integration candidate assembled | Latest CI/Preview and one focused end-to-end browser acceptance pass |
| Client portal sharing — PR #36 | Approved additive migrations applied to BuildFlow Main; document and financial sharing switches remain OFF | Authenticated external-client allowed/denied tests |
| Pilot operations/commercial pack — PR #37 | Draft onboarding, UAT, support and pricing documentation | Preserve separate pilot charter; complete release gates before launch |
| Communications — PR #38 | Draft permission hardening and safe Resend test path | Authenticated tests; do not enable customer email sending before domain verification |
| BIM foundation — PR #39 | Draft workspace and secure schema proposal | Database history and endpoint-isolation gate |
| BIM viewer — PR #40 | Draft viewer, revisions, issues and BCF prototype | Real IFC/BCF tests and secure database installation |
| VEA | Three-priority-specialist, read-only architecture remains governing scope | Fresh authenticated Projects, Finance and Operations acceptance remains outstanding |
| External integrations | Secure registry exists; provider account setup remains user-assisted | Complete only the adapters whose provider accounts and permissions are ready |
| n8n | Deliberately deferred | Do not add dependency to the MVP critical path |

## 6. Database and migration safety

The only Supabase backend is BuildFlow Main. It currently contains the existing business data and migration history; it is not a disposable BIM test database.

The BIM schema proposal remains review-only. Before applying it:
1. Prove that Vercel Production cannot write to this same Supabase project.
2. Reconcile the existing migration ledger with repository migration sources; do not replay or rewrite migration history.
3. Generate a timestamped migration using the Supabase CLI.
4. Review dependencies, foreign keys, grants, RLS, storage policies and rollback implications.
5. Apply only to the authorised Development target after the target is proven safe.
6. Run authenticated positive/negative role, tenant, project and storage tests.

No database migration or Production deployment has been performed as part of this update.

## 7. Next execution sequence

### Parallel work

- Continue viewer and BCF hardening on the existing BIM branch.
- Prepare trusted IFC component/quantity extraction and provenance rules.
- Prepare the model-to-BOQ review workflow against existing boq_items.
- Prepare schedule/progress linking against existing schedule_activities and site_diaries.
- Maintain cross-module regression scenarios for CRM, projects, BOQ, procurement, inventory, finance, site reporting, client portal and VEA.

### Sequential dependencies

1. Confirm database environment isolation and reconcile migration history.
2. Generate and review the proper BIM migration.
3. Apply to the authorised Development target.
4. Run role, tenant, project and private-storage tests.
5. Test real IFC/BCF fixtures and browser performance.
6. Implement trusted component/quantity extraction.
7. Implement human-reviewed BOQ mapping.
8. Connect schedule, site progress, procurement and cost records.
9. Add read-only VEA BIM insights.
10. Complete the integrated market-MVP acceptance and pilot gates.

## 8. Release boundary

- No new Supabase or Vercel project.
- No new BIM development branch.
- No migration applied in this update.
- No Draft PR merged.
- No Production deployment.
- External-client sharing remains OFF.
- Original IFC and revision files remain intended to be immutable.
- Unknown or untested capabilities are not described as accepted or market-ready.


## Build and implementation update — 14 December 2026, 12:55 +02:00

- Corrected a fallback bug in the browser quantity preview: when the Fragments GUID lookup omits a value, the extractor now falls back to the IFC GlobalId attribute instead of an empty string caused by nullish-coalescing on a non-null empty string.
- Added `docs/bim/BIM_TRUSTED_EXTRACTION_AND_BOQ_MAPPING.md` as the next implementation contract. It defines the browser/worker trust boundary, source hash and parser provenance, immutable extraction runs, idempotency, unit/dimensional rules, human-reviewed BOQ mapping and cross-workflow ownership.
- GitHub Actions BuildFlow CI run #410 passed on PR #40 merge candidate commit `534c1c5c9c1c2c569461196446bd424722e60da9`: dependency-security and validation jobs both succeeded. Production dependency audit found 0 vulnerabilities; full dependency audit passed the moderate-and-above gate. One low-severity dev-tree minimatch advisory remains documented and is not a production dependency finding.
- Vercel Preview for branch commit `eda86cd85e0cc3f66e21ded666dd5df78561c06d` is READY at `https://construction-ny94maeqm-aemakazhe-9121s-projects.vercel.app`. Lint, TypeScript and Vite production build completed. Non-blocking warnings: a 5.25 MB BIM viewer chunk, Vercel/npm `cache-dir` configuration notice and upstream Node punycode deprecation.
- The successful CI run does not typecheck the paused `vea-chat` specialist-orchestration path; its previously recorded 33 strict Deno diagnostics remain a separate tracked task before specialist agents are re-enabled.
- The new extraction/BOQ document is a design contract, not a deployed worker or persisted feature. No BIM migration, database write, PR merge or Production deployment occurred.


## VEA type-check repair and full CI result — 14 December 2026, 11:10 +02:00

- The paused three-specialist implementation was unreachable after an unconditional single-assistant response return. Removed the dead specialist orchestration block and its unused context helpers/constants; the active VEA path remains one authenticated, organisation-scoped, read-only executive assistant. Specialist agents remain paused by design.
- The first strict Deno run exposed one stale reference to the removed specialist context (`sourceContext.summary`). Corrected it to use the authenticated `context.summary` supplied by the verified VEA context function.
- Expanded the existing CI workflow to run `deno check --no-lock --node-modules-dir=auto` against `supabase/functions/vea-chat/index.ts` alongside the existing three checked Edge Functions. This prevents this function from being silently excluded from strict type validation again.
- GitHub Actions CI run #416 passed on commit `a737e2d622ce526025fb8d1e4d99b89bcad566b1`: Edge Function Deno checks (including VEA), ESLint, application TypeScript, Vite production build, production dependency audit and full-tree moderate/high/critical audit.
- CI run #415 was the diagnostic run: dependency-security passed; expanded Deno validation caught the stale reference and correctly stopped later jobs. The follow-up commit fixed it and run #416 passed end to end.
- The Vercel deployment service returned a build-rate-limit failure for the code-only branch update. The latest prior frontend Preview remains READY at commit `96f264cc`; it does not deploy the changed Supabase Edge Function. The Edge Function was not deployed to Supabase in this run.
- No migration, database change, Supabase function deployment, PR merge or Production deployment occurred. The next authenticated VEA runtime acceptance remains user-session dependent.
