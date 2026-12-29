# Employee Hub — Phase 1
A modular internal employee portal and service-management foundation, based on the original HTML prototype. Built with Next.js App Router, TypeScript, Tailwind CSS and Supabase. English/Russian. No Atlassian UI copying.

## Start locally
Node.js 22.12+ required (tested on Node 24).
```sh
npm ci
npm run dev
```
Open http://localhost:3000 — without Supabase configuration you get the synthetic preview. This preview has working service/article search and language navigation but cannot create real tickets. The original full HTML demo remains under `reference/Employee_Portal.html`.

## Enable real employee accounts (staging first)
1. Create a **private non-production** Supabase project (or local Supabase CLI + Docker). In Authentication settings disable public signup, configure email/password and invite the first test account through the dashboard. For local password login, create a test user using trusted Auth administration, never store passwords in repo. Enable email confirmations as appropriate, configure site URL and approved redirect URLs.
2. Run the migration `supabase/migrations/202612290001_foundation.sql` using the Supabase CLI or dashboard SQL editor as trusted owner. For fresh local Supabase, `supabase start` then `supabase db reset` applies migrations. Do not reset an existing/production database.
3. In the dashboard, obtain the UUID of the first test Auth user. Copy `supabase/bootstrap.example.sql` into the SQL editor, replace placeholder UUID and company name/slug and execute once. It creates a company, admin membership, service departments, request types, one draft article, and test onboarding assignments; it does not create Auth users. If the user UUID is absent it fails safely.
4. Copy `.env.example` to `.env.local`, fill in project URL and publishable key (legacy anon key also works in that variable). Never use a service-role key or publish credentials. Restart the dev server.
5. Visit `/en/login` or `/ru/login`; sign in to your test account, choose company, submit a request, review it, complete a task. Test a second company and accounts with different roles before proceeding.
6. To provision additional users: create/invite with Auth dashboard, then trusted admin insert membership with exact company/user IDs, role and display name; assign departmental scope with department_memberships for agents. No self-signup or app self-promotion.

## Checks
```sh
npm run typecheck
npm test                  # pure domain + actual migration and RLS in PGlite (simulated auth.uid)
npm run build
npx playwright install chromium
npm run test:e2e          # public preview/navigation, mobile layout, unconfigured protection
```
Browser tests intentionally run with no credentials. For a preinstalled Chromium, set `CHROMIUM_EXECUTABLE`. Live Supabase login, session and REST policy integration still need staging verification.

## Documentation
- [AGENTS.md](AGENTS.md): standing instructions for Codex
- [PRD](docs/PRD.md), [Design system](docs/DESIGN_SYSTEM.md)
- [Architecture](docs/ARCHITECTURE.md), [Database](docs/DATABASE.md), [Permission matrix](docs/PERMISSIONS.md)
- [Roadmap](docs/ROADMAP.md), [Build log](docs/BUILD_LOG.md)

## Using Codex
Create a private GitHub repository, extract this folder, and initialize/commit/push source using your approved workflow. Do NOT include `.env.local`, `node_modules`, `.next` or real data. Connect Codex to the repo, tell it to read AGENTS.md and implement the next approved phase. No GitHub repo or deployment has been created on your behalf.

## Status
Phase 1 source and database policies implemented, not production-ready. Secure login is wired to Supabase but requires actual project configuration. Ticket creation and onboarding completion are implemented with database RPCs. Ticket desk is read-only; knowledge editor, workflows, email notifications, storage/attachments, configurable forms, analytics, directory and admin frontend are deliberately deferred. The portal includes synthetic demo content only. Never use it for employee payroll/visa data before staging verification and security review.
