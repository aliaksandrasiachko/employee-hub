# Product requirements — Employee Hub
Version 0.1 / Foundation

## Problem and users
Employees need a single browser link for knowledge, onboarding, and internal questions without learning a complex ticketing tool. HR, Housing, Accounting, IT, Immigration, Administration, Learning and other teams need scoped queues and clear accountability. Company admins configure their own tenant; no global admin role in the application.

## Product modules
| Module | First usable version | Later scope |
|---|---|---|
| Portal | Welcome, search, services, own recent requests, progress | Personalized links, announcements, notifications |
| Knowledge | Bilingual list and article viewer; draft visibility for editors/admin | Spaces, page hierarchy, version history, editing/publishing, attachments, acknowledgement |
| Service catalog | Company-scoped departments and request types, generic request form | Configurable typed fields, order, approval, attachments |
| My Requests | Create and view own requests/status | Replies, attachments, reopen, satisfaction |
| Service Desk | Scoped read-only queue and request detail | Assignment, status transitions, comments, approvals, SLA, queues, automation |
| Onboarding | Assigned tasks, completion progress | Templates, role-based assignment, due dates, manager view, related tickets |
| Administration | Membership and catalog provisioned by trusted DB admin | UI for invitation, department/role setup, workflow config and audit |
| People / Analytics | Deferred | Directory, audit, metrics and reporting |

## Foundation acceptance
- With no credentials: separate synthetic preview works; protected routes lead to login, no demo bypass.
- Authenticated invited account can choose only active company memberships. Role is set by admin, not browser.
- Company/department data is isolated by DB policies, not just links or client UI.
- Employee can create a valid request for an enabled company service and read only own requests. Agent sees own requests plus authorized departmental queue. Admin sees only their company's requests.
- Employee can mark own assigned onboarding task; cannot mutate other assignments.
- English/Russian chrome and bilingual catalog/articles/task labels; free text remains original.
- Responsive portal matches the agreed original palette and layout. Pass typecheck, domain and DB tests, production build, browser tests where available.
- No confidential data until live Auth, policies, backup, security review and staging verification.

## Explicit decisions
- Phase 1 supports generic request fields (subject/description/priority); custom forms from prototype are next phase.
- Service desk starts read-only; status changes and replies are not yet available.
- Password authentication is invite-only; MFA/SSO and invitation administration require next-phase decisions.
- No production deployment, cloud project, emails, payment, or storage bucket provisioned by this phase.
- Synthetic preview is publicly readable by design; actual tenant routes require Auth. No employee details are embedded in preview.
