# Architecture
## Runtime
```mermaid
flowchart TD
  Employee[Employee / Agent browser] --> Next[Next.js App Router]
  Next --> Proxy[Session refresh proxy]
  Next --> Server[Verified session + company membership]
  Server --> Queries[Company-scoped server queries]
  Server --> Actions[Validated server actions]
  Queries --> DB[Supabase Postgres: RLS]
  Actions --> RPC[Restricted RPCs]
  RPC --> DB
  Proxy --> Auth[Supabase Auth]
  Server --> Auth
```
No custom backend server needed yet. Next renders protected routes on demand, authenticates with `getUser()`, scopes queries, and authorizes active membership independently of Proxy. Each action repeats the same checks. Supabase Auth verifies identity and issues cookies via @supabase/ssr. RLS checks company and department boundaries even if a client bypasses UI. No service-role key in application. Auth errors fail closed.

## Routing
- `/[locale]/preview`: synthetic read-only design preview; services search + articles. Not access to tenant data.
- `/[locale]/login`: invited account password sign-in.
- `/[locale]/companies`: company memberships.
- `/[locale]/w/[company]`: authenticated portal.
- `.../services`, `.../services/[id]`: enabled services and request types.
- `.../knowledge`, `.../knowledge/[id]`: published content; editors/admin may read drafts.
- `.../requests`, `.../requests/new`, `.../requests/[id]`: employee own request list, create, detail (also visible where RLS grants departmental access).
- `.../desk`: agent/admin scoped read-only queue.
- `.../onboarding`: own assigned tasks and progress.

## Modularity
All interactions call shared `lib/access.ts` and `lib/actions.ts`. Refactor feature-specific queries into modules as volume grows. Domain/UI roles advisory only; DB policies authoritative. `lib/i18n.ts` for translations. Composite tenant foreign keys ensure related entities cannot point into another tenant. Ticket numbers are atomically allocated **per company**; UUIDs used for routes, not predictable numeric IDs.

## Selected constraints and scaling
- Current list queries bounded to 200 tickets or 500 articles; replace with cursor pagination and server-side indexed search before large-scale use, and source accurate whole-queue counts from dedicated queries (current counters describe loaded slice).
- DB privileges are read-only by default, even for admin; narrow RPCs for creation/task completion. App administration and arbitrary edits not implemented.
- No file uploads or notification jobs. Future storage must use tenant/ticket-specific keys with policies, malware checks and restricted download. Future worker/automation jobs must authenticate service identity and enforce tenant boundaries.
- Next phases add append-only ticket transition history, auditable admin writes, SLA calendar, workflow versioning, and separate approval entities; no destructive redesign.
- Security verification includes real Supabase on staging; in-process PGlite tests use actual PostgreSQL policies with simulated Auth uid, not a live JWT/session test.
- Dependency lockfile checked in. Hosting recommendation: Vercel or any compatible Next.js host; Supabase managed Postgres/Auth. No deployment yet.
