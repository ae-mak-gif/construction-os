# BuildFlow First Market-Ready MVP Delivery Standard

**Status:** Governing delivery standard  
**Effective date:** 1 December 2026  
**Product objective:** Deliver a coherent, usable first market-ready BuildFlow MVP for controlled use by real construction businesses, then pivot using evidence from customer use.

## 1. Governing constraint: do not repeat work

The following constraints govern all implementation:

- Do not repeat work already completed.
- Do not revisit functionality already implemented unless there is concrete evidence it is affected or an absolute security, data-integrity, or release requirement.
- Do not repeatedly recheck the same foundations.
- Do not allow an individual non-critical shortcoming to delay progress on unrelated modules.
- Treat existing implementation, test results, PR descriptions and deployment records as the starting point.
- When a problem is verified, fix only the affected area. Do not reopen an entire module or repeat its original audit.
- Record non-blocking shortcomings for a later product iteration.

## 2. First market-ready MVP scope

The first release should provide useful, connected workflows for:

1. **Organisation and access:** organisation context, membership, roles and appropriate tenant separation.
2. **Executive dashboard:** organisation and project overview, key financial and operational signals.
3. **Project management:** projects, tasks, assignments, progress and deadlines.
4. **Finance and cost control:** invoices, payments, expenses, budgets and useful project cost visibility.
5. **Estimating and BOQ:** estimates, BOQ items and project cost linkage.
6. **Procurement:** purchase requests, approvals, purchase orders and status tracking.
7. **Site operations:** Site Diary, work performed, labour, materials, equipment and essential inventory records.
8. **Risk, quality and safety:** capture issues/observations, assign follow-up and track resolution.
9. **CRM and communications:** enquiries, clients and operational communication.
10. **Client portal:** controlled visibility of relevant project information.
11. **VEA:** read-only portfolio, project, finance and operations intelligence, with missing or inaccessible data disclosed clearly.

A workflow is more important than a screen existing. Prioritise connected customer outcomes such as enquiry → project → task/BOQ → procurement → site activity/resources → finance → dashboard → VEA insight.

## 3. Parallel-cum-sequential execution model

### Parallel implementation

Advance these workstreams concurrently wherever dependencies permit:

- Projects, tasks and progress.
- Finance, BOQ, estimating and cost control.
- Procurement and suppliers.
- Site operations, Site Diary, labour, equipment and inventory.
- Risk, quality and safety.
- CRM, communications and client portal.
- VEA executive intelligence.

### Sequential integration

1. Resolve only genuine shared dependencies, contracts and data relationships.
2. Continue unaffected workstreams when another workstream is blocked.
3. Group related implementation into coherent PRs; avoid excessive micro-PRs.
4. Consolidate existing PRs and new work into a coherent release candidate.
5. Run one focused integrated MVP acceptance cycle.
6. Fix verified material failures; record and defer non-blocking shortcomings.
7. Prepare a controlled first release.

This model preserves necessary sequencing without putting the entire product into one serial queue.

## 4. Defer from the first release unless customer evidence changes priority

- Advanced BIM and model coordination.
- Sophisticated predictive AI forecasting.
- Advanced supplier scoring and supply-chain automation.
- Extensive accounting, payments and external integrations.
- n8n automation.
- Automated paid subscription billing, plan changes and advanced entitlement lifecycle.

A controlled pilot may use manually provisioned access where appropriate. Do not represent automated billing, paid tiers or quotas as implemented until they actually are.

## 5. Acceptance standard

For each workstream, distinguish:

- **Implemented:** code change exists.
- **CI passed:** automated checks passed for the relevant commit.
- **Preview ready:** deployment is available.
- **Workflow accepted:** the relevant signed-in end-to-end workflow has been confirmed.
- **Merged:** approved PR has entered its target branch.
- **Migration applied:** an authorised database migration has been applied.
- **Production released:** an authorised Production deployment is live.

Do not treat one state as proof of another.

The integrated acceptance cycle should focus on essential customer workflows, not repeat broad audits of completed areas. Reopen completed work only on concrete evidence of impact or an absolute security, data-integrity or release requirement.

## 6. Safety and delivery boundaries

- No PR merges without explicit user approval.
- No unapproved database migrations.
- No Production deployment or Production environment changes without explicit user approval.
- No paid plan upgrades or unexpected costs without explicit approval.
- VEA remains read-only; human approval is required for actions.
- Do not use the single BuildFlow Main Supabase database for artificial Preview transactions without explicit approval and an agreed safe test method.
- n8n remains deferred until the core MVP is stable.
- Preserve the eight-checkpoint BuildFlow roadmap as the overall governance framework; work in parallel within and across checkpoints where dependencies permit.

## 7. Pivot principle

The first MVP is a usable starting product, not the final form of the platform. Once controlled customer use begins, prioritise improvements using observed workflow friction, customer value, operational risk, adoption and commercial evidence. Do not hold the first release hostage to advanced capabilities that customers have not yet demonstrated they need.

## 8. Current execution instruction

Use the existing repository, branches, PRs, migrations, tests and deployments as the baseline. Reuse work already completed. Continue implementation across unfinished workstreams in parallel-cum-sequential batches. The immediate objective is the first market-ready MVP, followed by evidence-led iteration.
