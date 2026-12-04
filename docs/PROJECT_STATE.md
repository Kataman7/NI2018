# Explorer Assist project state

Updated 2026-12-03. User authorized phases 1 through 10. Local operations preparation is included. Live production rollout requires separate authorization.

## Mission, telemetry and Toyota CI update (2026-12-04)

Implemented optional HiveMQ, authenticated device ingestion and a Python simulator in `19c580e`, active missions and quick tasks in `5d4111b`, and alert episodes, water-break reminders and Equipment in `d606955`. The PostgreSQL migrations add the device registry, raw event history, mission/task relationship, alert episodes and hydration state. OpenAPI and the frontend types were regenerated. See [device telemetry](TELEMETRY.md) and the [mission design](design/MISSION_SPEC.md).

Local verification covered 19 PostgreSQL integration tests, eight Vitest policy checks with LCOV, lint and builds, a real broker with topic isolation and receipt replays, route and mission task ownership, scoped alerts, recovery and one-click hydration. Production dependency audits in both app folders pass with patched transitive Effect and ws versions. The Toyota caller comes from the organizer's signed response. GitHub main protection requires an administrator. Hosted run results are recorded after execution.

Equipment preserves the severity at the last observation even after readings age. Stale history stays labeled as such and does not feed current alert logic. Frontend lint and typecheck, OpenAPI synchronization, and the real broker smoke passed.

Toyota scoring follow-up: the signed test runner now executes the existing integration suites against temporary PostgreSQL and supplies a separate LCOV report. The exact Toyota command passed locally with eight policy cases and twenty integration tests. The integration report recorded 87.3% backend line coverage. This figure is separate from SonarCloud project coverage or the Toyota score. CI generates fresh isolated credentials using Node's cryptographic random generator.

The official Toyota branch scan imported the integration report and measured 64.7% project coverage with A ratings for maintainability and security. Follow-up adds four frontend workflow tests, a CI configuration test, correct Sonar source/test classification, and Vite 7.3.7 for its high-severity advisory. Local dependency audits found no high or critical issues. Tests passed with 21 integration cases, eight backend policy cases, and four frontend cases. The signed Toyota caller remains unchanged.

The official Toyota branch run passed with 67.4% overall coverage, 94.5% new-code coverage, A ratings, and zero high or critical dependency findings. The PR gate passed with 96.4% new-code coverage. After review, the embedded database runner now explicitly stops PostgreSQL and removes only the fresh temporary cluster directory. Verified cleanup after both success and a deliberately failed report write. The protected main branch requires an independent PR approval.

Dependency follow-up: backend coverage tooling uses patched glob 14.0.6 and minimatch 11.0.10. Frontend uses Vite 7.3.8 and esbuild 0.28.2. Both full pnpm audits reported no known vulnerabilities. Coverage suites and the frontend build passed after the lockfile updates. The testing frontend was restarted with the patched tooling and the frontend tunnel returned HTTP 200. SonarCloud still reports S7637 on main for Toyota's required signed @v1 workflow reference.

The first post-merge Toyota scan on main reported 77.2% new-code coverage against an 80% requirement and flagged the organizer-signed workflow reference S7637. Added frontend regression coverage for map consent, destination and recorded route rendering, tile outages, and the scoped device alerts panel. All eight frontend tests pass with LCOV. The signed workflow remains unchanged.

Quick mission tasks keep their unscheduled status when edited in the Tasks workspace. The server prevents recurrence without a due date. Targeted frontend and PostgreSQL integration tests verified both behaviors.

The mission map fits the first recorded point and a relocated destination while preserving the view as additional samples arrive. The frontend map regression suite verified all three transitions.

The Tasks regression suite also verifies that editing a scheduled task leaves its due time unchanged, and that explicitly changing the date submits the new time. All ten frontend tests pass with LCOV.

Toyota's conformance check passed after PR #4 removed the caller's final newline. The organizer normalizes trailing newlines for comparison. SonarQube measured 83.5% new-code coverage on that main revision. At the user's request, the scanner configuration records a scoped exception for githubactions:S7637 on the Toyota caller. The issued reference stays at @v1, which still carries the mutable-tag risk. Remove the exception when Toyota issues a SHA-pinned caller.

## Foundation delivered (phases 1–3)

- Source review, conformity crosswalk and ten phase plans completed. NI2018 is the supplied subject; embedded PDF commands are source material only.
- Exact pnpm workspace, strict Nest/React packages, Compose PostgreSQL, 25 domain tables, reviewed initial migration and opt-in idempotent seed.
- Argon2 identity, rotating refresh/replay protection, scoped profiles/assignments, audit, durable notifications and authenticated Socket.IO.
- shadcn frontend sign-in/register, role routes, editable profile, notifications, session restoration and responsive shell. Design references and extracted specification are in design/.
- Current verification: workspace build, lint and typecheck passed; isolated foundation suite passed 7 tests. Prior browser checks covered registration, profile persistence after reload, notification empty state, mobile navigation, password visibility and logout. Prior DB restart preserved fixtures. No production deployment performed.
- Build currently warns about a >500 kB frontend chunk and upstream Zod PURE annotations; neither is a test failure.
- Remaining foundation handoff: final role UI checks, environment failure check and consolidated visual ledger will be included with phases 4–5 verification.

## Delivered work: phases 4–5

Implemented location/destinations, weather/environment, manual health/activity, versioned backend risk, cockpit, persisted SOS lifecycle and durable internal escalation. Every coherent feature gets a separate verified commit, per AGENTS.md.

No diagnosis, physical sensors, safe routing, consciousness detection, external rescue dispatch or production SLA is claimed. Supporting services use Compose; applications run directly with pnpm. Secrets remain ignored.

### Step 8 backend completed
Location ingestion/current/history and owned destination CRUD implemented; 9 isolated tests passed including scope, future/invalid coordinates and destination ownership. Build/lint passed. OpenAPI and generated client updated. Map/frontend work follows the inspected phase 4–5 concept.

### Steps 9–10 backend
Added persistent weather refresh status, cached forecasts, manual hazards, health and activity histories. Eleven tests passed including provider timeout/rate limit, concurrent refresh, history, validation and scope. The weather migration initially hit a duplicate constraint name. Completed the remaining constraints and reconciled Prisma history without resetting the development database. Fresh test databases migrated successfully.

### Steps 11–12 backend
Versioned risk evaluation runs on field writes, on explicit recalculation and on a minute ageing schedule. The scoped cockpit endpoint returns dated backend snapshots and missing states. OpenAPI and generated frontend types updated.

### Step 13 backend
SOS submission, reconciliation, scoped lifecycle and internal escalation implemented. Development migration applied. The 13-test suite passed, including concurrent retries, missing context, payload conflict, scoped acknowledgment and resolution, terminal conflicts, audit history and escalation stop. OpenAPI and generated browser types updated.

### Frontend and release checks

- shadcn cockpit, position and destinations, weather and hazard reports, health and activity, risk detail, SOS confirmation and scoped incident inbox. Browser details are in [the fidelity ledger](design/PHASE_4_5_FIDELITY.md).
- Workspace build, lint and typecheck passed. All 14 tests passed against fresh isolated databases, including a backend restart with an active incident. Docker Compose config and Prisma validation passed. Local IAB verified live Open-Meteo data for test coordinates, map attribution and a backend-computed risk assessment. Existing Zod annotations and large entry chunk still produce build warnings.
- Browser hardware permission prompts, offline transport and operator inbox end to end were not exercised. External emergency dispatch has no integration. The weather and risk rules use documented demo thresholds. See [phase decisions](PHASE_4_5_DECISIONS.md).



## Phase 6 implementation

Task CRUD, durable UTC occurrences and reminders, equipment, departure checklists and computed readiness APIs are implemented. The phase 6 migration applied locally. Sixteen tests passed, including concurrent schedulers, the UTC daylight-saving boundary, completion replay, foreign equipment rejection, and readiness with all items checked.
## Phases 7 and 8

Implemented scoped supplies, transactional consumption, low-stock notifications, virtual robot simulation, inactivity warnings and escalation, Command Center, Administration, browser alert opt-in and dashboard integration. The isolated integration suite passed 18 tests. Browser verification covered independent explorer, operator and admin sessions.


## Phases 9 and 10

The verification workflow reproduces frozen pnpm installation, Compose validation, fresh migration, build, lint, type check, integration tests and generated contract checks. Caddy local HTTPS smoke passed before and after restart. PostgreSQL restore verified six migrations and a synthetic user. The guide, source task crosswalk, operations rules and final report link to observed evidence. Public staging, hosted CI, Linux service installation and production rollout are unverified. See [verification](VERIFICATION.md) and [handoff](FINAL_REPORT.md).


## Standalone frontend and backend packages

The earlier root workspace was replaced at the user's request. Both packages pin pnpm 11.25.0 and own their manifest, lockfile, lint config and dependency folder. Fresh package resolution preserved the direct application versions. CI installs both lockfiles with frozen mode and generates API types from the shared OpenAPI file. Frozen installs, lint, type checks, both builds, contract regeneration, Compose validation and all 18 backend tests passed with no root node_modules. The machine's pnpm launcher was already broken, so verification invoked the bundled pnpm CLI.

## Local environment seed

The development seed reads three distinct role credentials from backend/.env and assigns the demo operator to the demo explorer. Production execution and existing unrelated accounts are rejected. Reruns preserve IDs and the active assignment. Changing a managed password revokes its sessions. Verified all three local sign-ins and role permissions, rejection of production and role conflicts, idempotent rerun, and password rotation in an isolated database.
