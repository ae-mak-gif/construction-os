# BuildFlow BIM — integration register

**Principle:** BIM provides model-derived context to existing BuildFlow workflows. It does not create duplicate project, BOQ, procurement, finance or schedule ledgers.

| BuildFlow capability | Existing source of truth | BIM extension | MVP acceptance |
|---|---|---|---|
| Organisation and access | Existing organisation membership, roles and RLS | BIM-specific permission keys and project-scoped policies | Gate A |
| Projects | projects | Attach model register and disciplines to project | Gate A |
| Documents | project_documents and existing private document storage | Link source IFC, derived Fragments, BCF and revision metadata; retain a separate private BIM bucket | Gate A/B |
| BOQ and estimating | boq_items and existing estimate records | Element-to-BOQ mappings, extracted quantities and review status | Gate C |
| Cost control | project_budgets, project_costs and existing finance records | Compare approved model-derived quantities with existing budget/cost records | Gate C |
| Procurement | purchase_requests, purchase_orders, purchase_order_items and inventory records | Suggest materials/quantities and connect to existing procurement transactions | Gate C |
| Schedule | schedule_activities and dependencies | Link model elements to activities and planned dates | Gate C |
| Site progress | site_diaries and project_updates | Record model-linked physical progress with source and date | Gate C |
| Risk and quality | risks, quality_issues, inspections and RFIs | Link issues and observations to model/version and element GlobalIds | Later MVP increment |
| VEA | Existing executive orchestrator and specialist workflows | Read-only model, commercial and delivery analysis | Gate D |
| Client portal | Existing client portal and explicit sharing rules | Later, explicitly shared model views only; no internal BIM permissions inherited | Separate security gate |

## Data ownership rules

1. BuildFlow Projects owns project identity and project membership.
2. BIM models own model metadata, source versions and element references.
3. BOQ owns commercial item descriptions, units, rates and approved quantities.
4. Cost Control owns budgets, commitments, actuals and forecasts.
5. Procurement owns requests, orders, receipts and supplier records.
6. Scheduling owns programme activities, dependencies and baselines.
7. Site reporting owns site diary and field observations.
8. VEA consumes authorised data and returns attributed analysis; it does not become the source of truth for source records.

## Integration order

- First: project/document access and model register.
- Second: viewer, component properties and extraction.
- Third: BOQ mapping with human approval.
- Fourth: schedule and site progress.
- Fifth: procurement/cost impact analysis.
- Sixth: BCF/IDS and VEA intelligence.
- Later: client model sharing, advanced clash detection, 4D simulation and digital-twin functions.
