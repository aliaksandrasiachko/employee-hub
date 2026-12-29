# Codex instructions — Employee Hub

## Mission
Build a browser-based internal employee experience and service-management platform. Functional inspiration: knowledge spaces and service workflows; never reproduce another vendor's proprietary UI. The original design reference is `reference/Employee_Portal.html` (read-only). Product scope lives in `docs/PRD.md` and phased scope in `docs/ROADMAP.md`.

## Design
- Preserve #151610 ink, #DDF28D lime, #F4F5EF surface, #FFFFFF background; Inter/system sans; thin borders, restrained icons, minimal shadows. Use the shared Tailwind tokens/components and `docs/DESIGN_SYSTEM.md`.
- Responsive layouts and keyboard-visible focus. English/Russian for all new interface copy; no hardcoded English labels in product screens. User-authored text is not automatically translated.
- No gratuitous cards, badges, or filler text. Keep the employee portal simple and administrative complexity in separate workspaces.

## Architecture & security
- Next.js App Router, strict TypeScript, Tailwind CSS 4, Supabase Auth/Postgres. Server components and server actions by default; use client components only for interaction.
- Every company-scoped server action/read verifies the authenticated user and active membership. Never trust a company ID, role, employee ID, or status from a form, browser storage, route, user metadata, or unverified session.
- PostgreSQL RLS is the enforcement layer. Scope every table and foreign key by company. Use authenticated client with publishable key; never expose or require service-role key in the browser.
- Invite-only authentication; self-service membership/role changes forbidden. Department assignments are explicit. User-created requests use narrow validated RPCs. No new direct DML grants without policy tests.
- Keep all migrations forward-only once applied; local phase-1 baseline may be changed only before first deployment. Never log passwords, tokens, sensitive ticket contents, or employee documents.
- Preview mode is synthetic and separate. Never use it as a production auth bypass. Do not use real employee, payroll or immigration data in tests.
- New integrations, production DB changes, commits/pushes, deployment, access grants and secrets require an explicit user instruction and a reviewed target. No automated production changes.

## Workflow
1. Read this file, relevant docs, and current source. Scope one phase or coherent feature.
2. State acceptance criteria, implementation plan, risks and dependencies.
3. Add or update tests; implement; verify the actual result.
4. Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` if browser is available. Verify real Supabase separately before production.
5. Update build log and roadmap with observed outcomes and limitations; don't mark untested behavior complete.
6. No commits, pushes, or deployment unless explicitly requested.

## Repository
- `app/[locale]/...` localized routes
- `components/` shared layout and portal primitives
- `lib/` domain, translation dictionary, server auth, queries, actions
- `supabase/migrations/` versioned database schema
- `supabase/tests/`, `tests/` synthetic fixtures, PostgreSQL and browser tests
- `docs/` product, security and architecture decisions
- `reference/` legacy prototype only

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
