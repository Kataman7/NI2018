# Coding steps to execute later

All steps are **NOT STARTED**. This document is a plan, not an instruction to begin coding now. Source task identifiers B1-B14, F1-F14, D1-D4, and X1-X5 refer to the idea PDF; prerequisite repairs and user constraints below take precedence over its illustrative ordering.

## Detailed numbered phases

See [phases/README.md](phases/README.md) and folders 1-10 for inputs, ordered work, deliverables, decisions, exit checks and the full source-task crosswalk. Steps 0-21 below retain their identity and prerequisites. See [PDF_CONFORMITY.md](PDF_CONFORMITY.md) for alignment and intentional differences.

## Execution method

For each step: read its inputs, name the smallest verifiable result, implement the coherent slice, run relevant checks, fix failures, update contracts and PROJECT_STATE, then continue. Use pnpm with a separate lockfile for each application. Do not add unnecessary unit tests; choose focused behavior/regression checks proportionate to risk, and avoid duplicate coverage. Do not advance dependent work with known failing verification. No fixed hours are promised.

| Step | Prerequisites and source mapping | Coding work and planned files | Exit check |
| --- | --- | --- | --- |
| 0. Resolve foundation decisions | User authorizes coding; these docs | Verify stack compatibility; record exact versions; settle API envelope/auth transport and minimum schema additions | Decisions documented with official evidence; no contradictory dependencies |
| 1. Design complete workflows | Step 0; F2 design preparation | Generate primary cockpit, SOS states, checklist, and Command Center concepts plus mobile/detail views; record accepted copy/tokens/assets in design docs | Required workflows and failure states covered; accepted concept identified before frontend coding |
| 2. Database service | Step 0; adapted D1 | Add compose.yaml for db only, persistent volume, loopback binding, health check, env examples and ignore rules | Compose validates; db healthy; host connection works; restart preserves data |
| 3. Backend foundation | Steps 0, 2; B1 | Create backend package/config, strict TS, Nest bootstrap, env validation, safe exception envelope, health/readiness, Swagger, Prisma adapter | Build/type/lint pass; health/docs available; invalid env fails clearly |
| 4. Schema and migrations | Step 3; B2 | Define entities/enums/relations in backend/prisma; sessions, assignments, destinations, delivery and consumption additions; migrate and explicit demo seed | Fresh isolated db migrates; constraints and indexes verified; seed repeat behavior documented |
| 5. Identity and ownership | Step 4; B3, B4 | Argon2, short access JWT, rotating/revocable refresh sessions, safe registration, guards, profiles, assignments, admin management, audit | Login/rotation/logout work; old refresh replay rejected; other explorers and unassigned operators denied |
| 6. Notifications and event foundation | Step 5; prerequisite extracted from B5-B9/B13 | Authenticated gateway, server-chosen rooms, notification persistence/delivery retries, notification read API, authorization hooks | Unauthenticated connections denied; cross-room access denied; persisted notifications survive disconnect |
| 7. Frontend foundation and auth | Steps 1, 5; F1-F3 | React/Vite strict TS, extracted design tokens, responsive shell, router, query/client providers, login/register/profile, refresh handling | Build passes; session restore/logout and role routing work; keyboard and mobile shell verified |
| 8. Position and itinerary | Steps 5-7; B5, F5 | Location ingestion/history, browser geolocation, map, configured destinations and itinerary representation | Valid bounds/accuracy/timestamps; denied GPS and unavailable tiles handled; no fabricated position or navigation claims |
| 9. Weather and environment | Steps 6, 8; B6, F6 | Provider adapter/timeouts/cache/freshness, forecast, manual danger reporting, configurable rules and alerts | Provider failure/rate limit preserves dated data; event provenance visible; no fake automatic wildlife detection |
| 10. Health and activity collection | Steps 5-7; B7, activity foundation from B13; F7 | Manual health/activity entry and history, range validation, units, event publication, recalculation hook | Invalid input rejected; history retained; no sensor claims; hook verified independently until risk module exists |
| 11. Explainable risk | Steps 9, 10; B8, F8 | Versioned demo configuration, freshness evaluation, deterministic scoring and factors, persisted history, readable visualization | Boundary/missing/stale/determinism tests pass; frontend does not recompute score; insufficient data is explicit |
| 12. Cockpit vertical slice | Steps 7-11; dashboard subset of B14, F4 | Minimal dashboard aggregation endpoint and dashboard page consuming authorized summaries | One explorer sees dated source-labeled metrics, tasks/readiness placeholders as unavailable until implemented, errors and SOS entry; phone layout checked |
| 13. SOS lifecycle | Steps 5, 6, 8, 11; B9, F9 | Idempotent creation with available location/risk, transactional delivery record, acknowledge/resolve/cancel rules, versioned internal escalation policy with durable deduplication, history and UI confirmation | Explorer submits; assigned operator acknowledges; explorer sees change; duplicate/timeout/offline/denied-notification tests pass |
| 14. Tasks and protocols | Steps 5-7; B10, task half of F10 | CRUD, categories/priorities, recurrence subset, timezone semantics, durable reminders and completion history | Completion and overdue correct; restart/duplicate scheduler does not double-generate occurrences |
| 15. Equipment and departure readiness | Steps 5-7, 14; B11, checklist half of F10 | Equipment CRUD, status/battery/provenance, trip parameters, connector/communication checks, checklist items and backend readiness result | Required missing/non-operational/stale/insufficient items block readiness; percentage alone never proves readiness |
| 16. Resources and virtual robots | Steps 5-7; B12, F11 | Water/food/energy quantities/capacities, transactional consumption history, low-stock alerts; manual/simulated robot status; integrate provision stock with trip readiness | Concurrent usage cannot corrupt stock; bounds enforced; simulated robot data clearly labeled |
| 17. Command Center and inactivity | Steps 6, 8, 10, 11, 13; B13, F13 | Assigned-explorer lists/details, activity history, inactivity detection, escalation, emergency queue | Unassigned explorer absent from REST/events; duplicate warning prevented; inactivity does not imply unconsciousness |
| 18. Full real-time and integration | All feature slices; B14, F12, F14 | Unify contracts, snapshot refetch on reconnect, query invalidation, notification center and supplementary browser notification permission/granted/denied/unsupported states, audit/admin screens and settings, dashboard joins | Core multi-user workflows remain consistent after disconnect, assignment removal and token expiry; no dead controls |
| 19. Consolidated QA and CI | Step 18; X1-X3, D2 | Expand cross-module failure tests; workflows for lint/type/tests/build/migration/Compose validation; browser evidence and fidelity ledger | Critical journeys/security boundaries pass; build failure blocks CI; provider failures tested; checks have actual evidence |
| 20. Production and recovery preparation | Step 19; adapted D3-D4 | Host backend service, static frontend build delivery, private Compose db, HTTPS/proxy routing plan, migration/backup/restore/rollback procedures | Staging health/API/socket checks pass and isolated restore succeeds; no claim of live deployment without execution |
| 21. Verified handoff | Steps 19-20; X4-X5 | Update docs to actual implementation, quick start, verified docs/USER_GUIDE.md for explorer/operator/admin, limitations, docs/FINAL_REPORT.md and real screenshots | Fresh setup follows real commands; no nonexistent capability described as working |

## Working milestones

- Foundation: Steps 0-7 produce a runnable authenticated shell and persistent database.
- Explorer cockpit: Steps 8-12 produce location, environment, health and explainable risk.
- Assistance: Steps 13-15 produce persisted SOS and repeatable departure/protocol workflows.
- Full proposal: Steps 16-18 add resources, virtual robots, monitoring and complete integration.
- Delivery readiness: Steps 19-21 verify the system and document actual operation.

Tests belong inside the feature step; Step 19 consolidates integration evidence rather than postponing all testing. F4's full dashboard progressively gains implemented summaries. No fake metrics are used to make an incomplete milestone appear complete.

## Source coverage and changes

Every B1-B14/F1-F14 feature is represented above. D1/D3 are intentionally rewritten to exclude frontend/backend containers. D2 checks application builds and supporting-service Compose configuration rather than nonexistent application images. D4 remains backup/monitoring/recovery. X1-X5 remain validation and verified documentation. Design preparation moves ahead of F1 UI code; gateway/notifications and dashboard contracts move earlier to satisfy real dependencies.
