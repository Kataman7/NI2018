# Phase 2: Persistent database and backend foundation

Status: **IMPLEMENTED; final handoff checks tracked in PROJECT_STATE**. Steps 2-4; adapted D1, B1-B2. Idea pp. 30-32, 54-55. [Phase index](../README.md).

## Entry gate and inputs

Phase 1 compatibility/contract decisions; design does not block DB preparation. Read [architecture](../../ARCHITECTURE.md), [database](../../DATABASE.md), [deployment](../../DEPLOYMENT.md), [API](../../API.md), root AGENTS and project state.

## Ordered work and deliverables

1. **Step 2:** create future Compose PostgreSQL service only, pinned image, loopback port, health check, restart policy, persistent volume, safe env examples and ignore rules. Verify the image's documented data directory and free ports. Keep test data isolated. No native PostgreSQL fallback or application Dockerfiles/services.
2. **Step 3:** create root pnpm workspace, pinned packageManager/shared lockfile and strict NestJS package. Implement validated environment, Prisma connection, safe errors/request IDs, redacted structured logs, DTO validation, liveness/readiness and OpenAPI. Future files include root workspace/manifests and `backend/src/{main.ts,app.module.ts,common,config,prisma}`; create feature modules only as needed.
3. **Step 4:** implement PDF entities/enums and necessary sessions, assignments, itinerary/destinations, forecasts, delivery records, consumption, emergency transitions and task occurrence identity. Define nullable unavailable data, provenance, UTC/timezones, FK/unique/check constraints and useful indexes. Decide retention/deletion actions before relations. Deliver `backend/prisma/schema.prisma`, reviewed migrations and explicit labeled development fixtures without production default credentials.

## Observable completion

- [ ] Compose validates, DB becomes healthy and host connection works.
- [ ] Stop/restart preserves an isolated test record; no existing volume is removed.
- [ ] Backend build/type/lint pass; liveness/docs work and readiness reflects DB state; invalid env fails clearly.
- [ ] Fresh isolated DB migrates; meaningful constraints reject invalid data; seed rerun behavior is documented.

## Handoff

Record actual commands, exact versions, constraints/migrations, results/skips and limitations in PROJECT_STATE. Update DB/API docs and OpenAPI together. No reset or force-push against existing data. Next: [phase 3](../3/README.md), following [shared execution rules](../README.md).
