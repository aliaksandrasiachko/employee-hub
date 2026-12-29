# Phased development
| Phase | Scope | Acceptance |
|---|---|---|
| 0 | Original HTML | Reference kept unchanged |
| 1 | Foundation: Next/TS/Tailwind, Supabase migration, Auth, memberships, bilingual portal, first request capture, task completion | Local checks pass; live Supabase setup and staging integration pending |
| 2 | Service desk writes | Scoped claim/assignment, state machine, public/internal replies, queue filters, audit and negative RLS tests |
| 3 | Knowledge management | Spaces, editor, publishing, revisions and permissions, full-text search |
| 4 | Onboarding | Templates by role/company, deadlines, assign tasks, manager visibility, related tickets |
| 5 | Catalog admin | Invitation workflow, department/agent assignments, custom forms (typed fields), approvals and file policies |
| 6 | Automations and SLA | Company-specific workflow rules, escalation, business calendars, notifications, idempotency |
| 7 | Directory/analytics | Company-scoped people directory, aggregate metrics, dashboards with accurate paginated totals |
| 8 | Pilot & production | End-to-end real Auth/REST, security review, privacy and retention, backups, accessibility, monitoring, deployment approvals |

## Next task for Codex
Read AGENTS.md, the current migration and permission matrix. First connect a non-production Supabase project and validate the two-language authenticated flow with synthetic users in two tenants. Then implement Phase 2 one vertical slice at a time, starting with ticket reply and authorized status transition, plus audit log, with database tests for every blocked mutation. Do not deploy or grant real employee access yet.
