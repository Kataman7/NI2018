# Explorer Assist project state

Updated 2026-12-03. User authorized phases 1â€“5; phases 6â€“10 and production deployment remain planned.

## Foundation delivered (phases 1â€“3)

- Source review, conformity crosswalk and ten phase plans completed. NI2018 is the supplied subject; embedded PDF commands are source material only.
- Exact pnpm workspace, strict Nest/React packages, Compose PostgreSQL, 25 domain tables, reviewed initial migration and opt-in idempotent seed.
- Argon2 identity, rotating refresh/replay protection, scoped profiles/assignments, audit, durable notifications and authenticated Socket.IO.
- shadcn frontend sign-in/register, role routes, editable profile, notifications, session restoration and responsive shell. Design references and extracted specification are in design/.
- Current verification: workspace build, lint and typecheck passed; isolated foundation suite passed 7 tests. Prior browser checks covered registration, profile persistence after reload, notification empty state, mobile navigation, password visibility and logout. Prior DB restart preserved fixtures. No production deployment performed.
- Build currently warns about a >500 kB frontend chunk and upstream Zod PURE annotations; neither is a test failure.
- Remaining foundation handoff: final role UI checks, environment failure check and consolidated visual ledger will be included with phases 4â€“5 verification.

## Current work: phases 4â€“5

Implemented location/destinations, weather/environment, manual health/activity, versioned backend risk, cockpit, persisted SOS lifecycle and durable internal escalation. Every coherent feature gets a separate verified commit, per AGENTS.md.

No diagnosis, physical sensors, safe routing, consciousness detection, external rescue dispatch or production SLA is claimed. Supporting services use Compose; applications run directly with pnpm. Secrets remain ignored.

### Step 8 backend completed
Location ingestion/current/history and owned destination CRUD implemented; 9 isolated tests passed including scope, future/invalid coordinates and destination ownership. Build/lint passed. OpenAPI and generated client updated. Map/frontend work follows the inspected phase 4â€“5 concept.

### Steps 9â€“10 backend
Added persistent weather refresh status, cached forecasts, manual hazards, health and activity histories. Eleven tests passed including provider timeout/rate limit, concurrent refresh, history, validation and scope. The weather migration initially hit a duplicate constraint name. Completed the remaining constraints and reconciled Prisma history without resetting the development database. Fresh test databases migrated successfully.

### Steps 11â€“12 backend
Versioned risk evaluation runs on field writes, on explicit recalculation and on a minute ageing schedule. The scoped cockpit endpoint returns dated backend snapshots and missing states. OpenAPI and generated frontend types updated.

### Step 13 backend
SOS submission, reconciliation, scoped lifecycle and internal escalation implemented. Development migration applied. The 13-test suite passed, including concurrent retries, missing context, payload conflict, scoped acknowledgment and resolution, terminal conflicts, audit history and escalation stop. OpenAPI and generated browser types updated.

### Frontend and release checks

- shadcn cockpit, position and destinations, weather and hazard reports, health and activity, risk detail, SOS confirmation and scoped incident inbox. Browser details are in [the fidelity ledger](design/PHASE_4_5_FIDELITY.md).
- Workspace build, lint and typecheck passed. All 14 tests passed against fresh isolated databases, including a backend restart with an active incident. Docker Compose config and Prisma validation passed. Local IAB verified live Open-Meteo data for test coordinates, map attribution and a backend-computed risk assessment. Existing Zod annotations and large entry chunk still produce build warnings.
- Browser hardware permission prompts, offline transport and operator inbox end to end were not exercised. External emergency dispatch has no integration. The weather and risk rules use documented demo thresholds. See [phase decisions](PHASE_4_5_DECISIONS.md).



## Phase 6 implementation

Task CRUD, durable UTC occurrences and reminders, equipment, departure checklists and computed readiness APIs are implemented. The phase 6 migration applied locally. Sixteen tests passed, including concurrent schedulers, the UTC daylight-saving boundary, completion replay, foreign equipment rejection, and readiness with all items checked.
