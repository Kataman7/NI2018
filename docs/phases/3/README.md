# Phase 3: Identity, notifications and authenticated UI

Status: **IMPLEMENTED; final handoff checks tracked in PROJECT_STATE**. Steps 5-7; B3-B4, F1-F3, early event/notification prerequisite from B5-B9/B13 and F12. Idea pp. 32-35, 42-45, 52. [Phase index](../README.md).

## Entry gate and inputs

Phase 2 complete; accepted phase 1 concepts before UI code. Read [security](../../SECURITY.md), [API](../../API.md), [database](../../DATABASE.md), [UX plan](../../UX_PLAN.md), root AGENTS and project state.

## Ordered work and deliverables

1. **Step 5:** implement Argon2, safe EXPLORER-only registration, login, short access JWTs, rotating hashed refresh sessions, replay detection, expiry/logout and disabled-user handling. Finalize browser origin/cookie/CSRF and socket renewal policy. Establish controlled admin provisioning.
2. Add own profiles, restricted contact/medical fields, assignments and admin user management, with nested ownership and sensitive/admin audit. Deliver future `backend/src/{auth,users,explorers,audit}`, scoped DTOs/guards and corresponding OpenAPI.
3. **Step 6:** implement durable recipient notifications/delivery records, bounded retries/deduplication, recipient read-status endpoints and authenticated gateway. Server chooses authorized rooms, rechecks assignments/session status and revokes subscriptions when access changes. Use a DB-backed worker/single scheduling owner initially.
4. **Step 7:** implement strict React/Vite shell from accepted design, router/providers, shared API client, TanStack Query server cache, minimal UI/session state, accessible login/register/profile and role navigation. Handle session restore, refresh failure/expiry/logout and socket renewal coherently. Future files live under `frontend/src/{app,components,features/auth,services}` with its own pnpm lockfile.

## Observable completion

- [ ] Signup cannot grant elevated roles; login/expiry/rotation/replay/logout and disabled-user checks pass.
- [ ] Explorer A cannot access B; unassigned operators and forbidden nested IDs fail; assignment revocation affects HTTP and sockets.
- [ ] Notifications survive disconnect and bounded retry without duplicates; unauthorized room membership fails.
- [ ] Browser session restore/logout and role routing work; phone/tablet/desktop shell and keyboard/focus match accepted concepts.

## Handoff

Record exact contracts/events/migrations, commands/results/skips and limitations in PROJECT_STATE. Future features remain unavailable, with no fake production metrics. Next: [phase 4](../4/README.md). Follow [shared execution rules](../README.md).
