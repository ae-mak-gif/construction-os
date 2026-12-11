# BuildFlow Pilot Role-Based Onboarding and Administrator Guide

**Status:** Pilot preparation draft  
**Applies to:** BuildFlow controlled construction pilot  
**Release dependency:** Do not invite external client users or enable live client sharing until Checkpoint 7 access-control and release gates are accepted.

## 1. Purpose and operating principles

This guide standardises organisation setup, first-project preparation and role-based onboarding. BuildFlow Main is the single system of record. Each pilot organisation is a tenant within the shared application; do not create a separate database for a pilot customer.

- Use a low-risk, real project or an explicitly labelled training project.
- Use named individual accounts; never share logins.
- Give each person the minimum role and project access needed.
- Keep client document and financial sharing OFF by default.
- Do not enter real bank credentials, payment-card data, passwords or provider secrets in project notes or support tickets.
- During UAT, use controlled test records. Do not create real purchase orders, release supplier payments or submit real payment transactions.
- Record onboarding completion and any access exception.

## 2. Organisation administrator: setup sequence

1. Confirm the organisation's legal/trading name, primary administrator and authorised sponsor.
2. Create or confirm the organisation using the approved provisioning process.
3. Confirm the administrator is an internal organisation member and has the Organisation Admin role.
4. Invite each internal user individually and assign the least-privilege role.
5. Create or select one pilot project and confirm its organisation association.
6. Assign project membership: Project Manager, Site Manager and Finance User as applicable.
7. Confirm project name, reference, location, currency, planned dates and project status.
8. Configure project modules and registers needed for the pilot; do not populate unrelated modules merely to make the system look complete.
9. Confirm document categories, approval responsibility and naming convention.
10. Review external client access. Leave both document and financial sharing disabled.
11. Confirm the organisation's support contact and escalation route.
12. Run the role-specific smoke checks in section 4 and record evidence in the UAT register.

**Administrator must not:** change production security settings, bypass approvals, share internal credentials, enable client sharing before acceptance, or promise unsupported integrations/features.

## 3. Role-based quick-start instructions

### Organisation Admin
**Purpose:** administer the organisation, users, access and organisation-level configuration.

First-use tasks:
- Check organisation profile and primary contact details.
- Invite users using their own email addresses.
- Assign roles only after confirming each person's responsibilities.
- Remove access promptly when a person leaves the organisation.
- Confirm project membership separately from organisation membership where the product supports that distinction.
- Review integration connection status; configure providers only through the approved Settings → External connections workflow.
- Keep provider credentials in the provider's secure configuration flow. Never send credentials to BuildFlow support.
- Review audit and access records where available.

Acceptance evidence: organisation selected correctly; users see only permitted organisations/projects; role changes take effect; removed users lose access.

### Project Manager
**Purpose:** coordinate delivery, programme, progress, tasks, approvals and project-level reporting.

First-use tasks:
- Confirm project baseline, milestones, key dates and responsible people.
- Review tasks and deadlines; assign owners and due dates.
- Record progress against the agreed programme and explain material variance.
- Review site reports, issues, risks, variations and procurement requests.
- Route approvals through the configured workflow; do not treat a draft or submitted request as approved.
- Review project dashboards against underlying records before circulating reports.

Acceptance evidence: PM can manage assigned project workflows but cannot administer unrelated organisations or access restricted finance/security controls.

### Finance User
**Purpose:** maintain project financial records and provide controlled financial visibility.

First-use tasks:
- Confirm organisation/project currency and financial conventions.
- Review approved BOQ/budget information available to the role.
- Record or review invoices and payment allocations using controlled test data during UAT.
- Distinguish invoice issue date, due date, paid amount and outstanding balance.
- Reconcile displayed totals to source records before relying on reports.
- Do not expose internal costs, payroll, supplier pricing, margins or forecasts to external clients.

Acceptance evidence: authorised finance records are accessible; unauthorised project or organisation financial data is denied; totals reconcile.

### Site Manager
**Purpose:** capture daily site execution and evidence.

First-use tasks:
- Confirm assigned project and site.
- Submit the site diary at the agreed daily cut-off.
- Record work completed, labour/equipment deployed where enabled, materials received/used, delays, instructions, incidents and quality observations.
- Attach clear, appropriately labelled photos/documents where permitted.
- Raise issues and assign follow-up owners; do not silently overwrite prior records.
- Escalate safety-critical incidents using the organisation's established emergency process, not only an in-app entry.

Acceptance evidence: Site Manager can create and update permitted site records from a mobile browser; cannot access unrelated projects or confidential finance/admin functions.

### External Client
**Purpose:** view only information deliberately released by the contractor.

This role is not an internal organisation membership. Access must be tied to an authorised project/client relationship and explicit project sharing settings.

First-use tasks after release approval:
- Sign in using an individually invited account.
- Open only the project shared with that client.
- View only approved documents individually marked for client release.
- View only the whitelisted invoice/payment summary when financial sharing is explicitly enabled.
- Report incorrect or inaccessible information through the agreed client contact.

**Never assume** that project membership or a visible sharing control means access is safe. Test both allowed and denied cases before enabling either share switch.

Acceptance evidence: client cannot enumerate internal organisations/projects, access unshared documents, view internal costs/payroll/margins, or use internal administration features.

## 4. First-session smoke checklist

- [ ] User can sign in and identify the correct organisation.
- [ ] User sees only assigned projects.
- [ ] Role-specific landing page and navigation are appropriate.
- [ ] User can complete one representative permitted task.
- [ ] User is denied one representative prohibited task.
- [ ] Record persists after refresh and re-login.
- [ ] Audit/history information is present where expected.
- [ ] Mobile browser workflow checked for Site Manager.
- [ ] No secrets or sensitive personal data entered into free-text fields.
- [ ] Any defect is logged with evidence and severity.

## 5. Pilot project setup checklist

- [ ] Sponsor and day-to-day project lead identified.
- [ ] Project is low-risk and suitable for controlled use.
- [ ] Internal roles and project membership confirmed.
- [ ] Project reference, location, currency and dates checked.
- [ ] Baseline programme and milestones agreed.
- [ ] BOQ/budget data approved for pilot use.
- [ ] Procurement test scope agreed; no live supplier commitment during UAT.
- [ ] Site diary/reporting cut-off agreed.
- [ ] Document classification and approval rules agreed.
- [ ] Client contact identified, but client access remains disabled until release gates pass.
- [ ] Support contact and weekly review slot agreed.
- [ ] Pilot success measures captured before start.

## 6. Completion record

For each onboarded organisation, record: organisation name/ID (in the controlled internal register), sponsor, administrator, project reference, users and roles, onboarding date, completed smoke checks, outstanding defects, sharing status, and approval owner. Do not publish personal contact details in a public repository.
