# Database schema
Schema of record: `supabase/migrations/202612290001_foundation.sql`.

| Table | Key / relationships | Purpose |
|---|---|---|
| companies | UUID PK, unique slug | Tenant |
| memberships | company_id + auth.users id | Active company membership and role |
| departments | company_id + id unique | Localized service departments |
| department_memberships | company_id + department_id + user_id | Department-scoped agent/manager assignments |
| request_types | company_id + department_id + id unique | Enabled localized types |
| articles | company_id, optional department_id | Bilingual content, published flag |
| ticket_counters | company_id PK (private) | Atomic company-local request number |
| tickets | company_id + id and reference unique | Requester, department/type, content, status, priority |
| ticket_comments | company + ticket and author membership | Public/internal comments; read only in Phase 1 |
| onboarding_tasks | company + id | Localized task definitions |
| onboarding_assignments | company + task + user | Individual assignment/completion |

## Integrity
All tenant-scoped relationships use composite foreign keys. References to Auth identity use uuid. Department affiliations reference a company membership. Request type must belong to selected department/company. A ticket cannot refer to an external requester. Auth deletion for users with tickets can be restricted by FK; retain/anonymize records in approved lifecycle workflow (not implemented).
Indexes on member lookup, agent assignments, ticket requester and queue, article publication, comments and onboarding.

## RPC
- `create_request(company,type,subject,description,priority)`: verifies active member, enabled department/type and content boundaries; uses auth.uid() as requester; assigns initial open status and tenant-local number atomically.
- `complete_onboarding_task(company,task,done)`: only caller's assignment, active membership.

Both functions security definer with locked search path, explicit grants for authenticated only. No free-form SQL. Membership and role provisioning via trusted DB admin until admin UI is developed.

## Roadmap
Ticket fields/versions/forms, tickets.assigned_to, message writes and transition history, approval records, audit log, SLA rules/events, article versions/spaces, onboarding template/assignment automation, notifications, file metadata, company settings. Design and permissions must be reviewed before introducing each.
