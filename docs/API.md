# API contract and roadmap

The implemented contract is published in [OpenAPI](openapi.json). Base path: /api/v1. Swagger is served at /api/docs. The roadmap table also lists future features. HTTP health is distinct from explorer health records: GET /api/v1/health is liveness; health-record reads use /api/v1/health/records to resolve the PDF's overlapping path suggestions. Readiness may use /api/v1/ready.

## Common contract

Proposed success envelope: data plus optional meta containing pagination. Proposed errors: error.code, error.message, optional field details, and requestId; no stack traces. Freeze exact DTOs/OpenAPI before paired frontend work. Use ISO-8601 UTC instants, UUIDs, explicit units, nullable unavailable values and explicit source/freshness metadata. Never expose password hashes, refresh tokens, or unfiltered Prisma entities.

Paginate history/list routes with bounded limits and stable ordering. Preserve observedAt/recordedAt separately from server receipt time. Mutation responses return authoritative persisted state. Reject malformed values and unauthorized scopes before side effects.

Explorer routes default to the authenticated explorer. Staff routes identify the explorer and enforce active assignment; an optional explorerId query parameter is never authorization. Admin management is explicit and audited.

| Area | Planned HTTP surface | Access and behavior |
| --- | --- | --- |
| Auth | POST /auth/register, /login, /refresh, /logout; GET /auth/me | Public registration creates EXPLORER only; refresh rotates; logout revokes session |
| Users/profiles | GET/PATCH /users/me; GET/PATCH /explorers/me | Own profile; field allowlists |
| Admin | GET /admin/users; PATCH /admin/users/:id; assignment CRUD; GET /admin/audit-logs; settings API as needed | ADMIN only; no generic privilege-changing mass assignment |
| Dashboard | GET /dashboard/overview | Scoped aggregation; per-section freshness and unavailable states |
| Locations | POST /locations; GET /locations/current, /locations/history | Explorer writes own; validation, source/time/accuracy |
| Itinerary | CRUD /destinations; itinerary read/update endpoints finalized at Step 8 | Own or explicitly authorized trip scope; no invented route-provider behavior |
| Weather | GET /weather/current, /weather/forecast | Backend adapter; cached/stale/failed states explicit |
| Environmental | GET/POST /environmental/events; PATCH /environmental/events/:id | Own reports or assigned authorized actions; no manufactured sensor provenance |
| Health/activity | GET/POST /health/records; GET/POST /activity | Scoped histories; validated units and provenance |
| Risk | GET /risk/current, /risk/history; POST /risk/recalculate | Backend-only computation; factors/config version/missing/stale inputs |
| Emergencies | POST/GET /emergencies; GET /emergencies/:id; PATCH /emergencies/:id/acknowledge, /resolve, /cancel | Idempotent activation; authorized transitions; explicit persistence acknowledgment |
| Tasks | GET/POST /tasks; PATCH/DELETE /tasks/:id | Ownership; completion and recurrence semantics |
| Equipment | GET/POST /equipment; PATCH/DELETE /equipment/:id | Operational/battery checks and protected referenced records |
| Checklists | GET/POST /checklists; GET/PATCH /checklists/:id; item mutations; readiness evaluation | Server recomputes blockers; item equipment must share explorer ownership |
| Resources | GET/POST /resources; PATCH /resources/:id; POST /resources/:id/consumptions | Transactional quantity updates, explicit units/history |
| Virtual robots | GET/POST /robots; PATCH /robots/:id | Manual or explicitly simulated records, no movement command |
| Notifications | GET /notifications; PATCH /notifications/:id/read | Recipient only; persistent in-app history |
| Monitoring | GET /monitoring/explorers; GET /monitoring/explorers/:id and scoped detail/history routes | Assigned operator or admin; no cross-assignment leakage |

## Emergency transitions and retry contract

ACTIVE -> ACKNOWLEDGED -> RESOLVED; ACTIVE -> CANCELLED for an allowed explorer/admin cancellation with reason. Operator resolution of an ACTIVE incident requires acknowledgment first. Acknowledgment belongs to assigned operators/admins, resolution to assigned operators/admins, and cancellation after acknowledgment is rejected. Step 13 implements these policies. All transitions record actor/time; terminal states reject conflicting changes. Repeating the same completed transition can return current state safely.

Require a client-generated idempotency key for SOS creation, scoped to the authenticated explorer and payload. Same key+payload returns the original incident; same key with a different payload is a conflict. On an ambiguous timeout, reconcile by key or retry with the same key; do not create a second emergency or claim failure/success without reconciliation.

## Socket.IO

Planned events from the idea: emergency.created, emergency.acknowledged, emergency.resolved; explorer.location.updated, explorer.health.updated, explorer.activity.updated; risk.updated; environmental.alert.created; notification.created. Add emergency.cancelled to match the cancellation lifecycle.

Shared envelope: eventId, eventType, occurredAt, entityId, explorerId when applicable, and a minimal typed payload. Authenticate the connection; authorize rooms server-side; avoid sensitive payload broadcast. After reconnect, refresh authorized snapshots/notifications. Invalidate/refetch TanStack Query entries; never independently recompute risk. The authenticated gateway emits minimal field invalidations and persisted recipient notification events. Lifecycle updates are exposed through authenticated reads and recipient notifications. Reconnect refreshes authorized queries.


## Implemented in phases 4â€“5

- Locations and destinations use existing tables. Reads accept an optional explorerId and enforce owner, active assignment or ADMIN scope. History routes support limit 1â€“100 and a nextCursor. Explorer writes use their own profile and explicit provenance.
- GET /weather/current and /weather/forecast return cached data and last attempt status. POST /weather/refresh starts a bounded refresh for the authenticated explorer. Forecast issuedAt is retrieval time and validAt is the model forecast hour.
- Health records, activity and environmental reports accept validated observations. GET /risk/current and /risk/history expose backend assessments. POST /risk/recalculate evaluates the explorer's snapshot. GET /dashboard/overview aggregates the current observations with timestamps and availability flags.
- POST /emergencies takes a UUID key and optional message. GET /emergencies/by-key/:key reconciles an uncertain response. List returns scoped summaries, and incident detail includes immutable submission context and transition history. PATCH acknowledge accepts no body fields. PATCH resolve and cancel accept a reason. Internal escalation uses durable due times and stops when the incident leaves ACTIVE.

See [phase decisions](PHASE_4_5_DECISIONS.md) for policies and provider links.


## Implemented in phases 6 through 8

- Tasks use /tasks, /tasks/:id/occurrences and an explicit occurrence completion action. Schedule edits preserve completed rows.
- Equipment and departure use /equipment and /checklists. Evaluation returns current server blockers, rule version, checked percentage and provisions.
- /resources records stock, and /resources/:id/consumptions takes an idempotency key and exact unit. /robots includes an explicit simulation endpoint for virtual records.
- /monitoring/explorers is restricted to staff and uses active operator assignments. Detail reads use the existing scoped field routes. /work/overview aggregates an explorer's current work and active SOS count.
- Admin routes expose paged account, assignment and audit records. A socket assignment change clears visible selected details and refetches authorized server state. Browser alerts use generic account notification text when opted in.

See [OpenAPI](openapi.json) for exact payloads and [operations rules](OPERATIONS_RULES.md) for scheduled behavior.

## Device telemetry and active missions

Use the generated OpenAPI contract for `GET /devices`, administrative `POST /devices` and `PATCH /devices/:id`, and `GET /missions/active`. Explorers can start a mission with `POST /missions`, add a task with `POST /missions/:id/tasks`, log drinking with `POST /missions/:id/drank`, and end the mission with `PATCH /missions/:id/end`. The optional explorer scope uses the existing staff assignment and audit checks. See [telemetry delivery](TELEMETRY.md) for broker topics and versioning.
