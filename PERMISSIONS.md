# Access control
Membership per company, not global role; inactive membership grants no access. Department roles agent/manager apply to a user whose company role is agent. A manager currently has the same read scope as agent; future queue-management permissions will distinguish them.

| Operation | Employee | Agent | Content editor | Company admin |
|---|---|---|---|---|
| Company catalog, published articles | Own companies | Own companies | Own companies | Own companies |
| Draft article read | No | No | Own company | Own company |
| Create request | Own active membership | Same | Same | Same |
| Read own requests & public replies | Yes | Yes | Yes | Yes |
| Other employee tickets | No | Assigned departments | No | Own company |
| Internal notes | No | Assigned departments | No | Own company |
| Read/complete own assigned onboarding | Yes | Yes | Yes | Yes |
| Read company assignments | No | No | No | Own company |
| Change role, membership, articles, ticket status or comments directly | No | No | No | No |
| Cross-company access without membership | No | No | No | No |

Company admin intentionally has company-wide ticket visibility; if payroll or housing must be hidden even from admin, revise policy before handling real data. No global user directory exposed. Admin provisioning through trusted Supabase dashboard/SQL only, not application UI. Future department manager may handle assignments, SLA and reports but only within authorized department.

## Defense in depth
- Server Auth `getUser()`; verified server membership on every protected route/action.
- RLS on every application table including private counters. Direct database DML revoked; RPCs bind verified auth.uid() and validate inputs.
- No authentication/role claims in localStorage; no trust in form-controlled company IDs or roles. Secure cookies managed by SSR. Preview uses fixtures only.
- Real Supabase validation must test Auth setup, logout, session refresh, password policy, invite-only and recovery, JWT claims, policies with actual REST keys, audit, backups, rate limits, logging and access reviews. Consider MFA/SSO for admins. Review data retention/jurisdiction and employee privacy before launch.
