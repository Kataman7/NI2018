# Planned API contract

No endpoints exist yet. Base path: /api/v1. Swagger is planned at /api/docs. HTTP health is distinct from explorer health records: GET /api/v1/health is liveness; health-record reads use /api/v1/health/records to resolve the PDF's overlapping path suggestions. Readiness may use /api/v1/ready.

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

ACTIVE -> ACKNOWLEDGED -> RESOLVED; ACTIVE -> CANCELLED for an allowed explorer/admin cancellation with reason. Operator resolution of an ACTIVE incident requires acknowledgment first. Acknowledgment belongs to assigned operators/admins, resolution to assigned operators/admins, and cancellation after acknowledgment is rejected. These are proposed policies to freeze at Step 13. All transitions record actor/time; terminal states reject conflicting changes. Repeating the same completed transition can return current state safely.

Require a client-generated idempotency key for SOS creation, scoped to the authenticated explorer and payload. Same key+payload returns the original incident; same key with a different payload is a conflict. On an ambiguous timeout, reconcile by key or retry with the same key; do not create a second emergency or claim failure/success without reconciliation.

## Socket.IO

Planned events from the idea: emergency.created, emergency.acknowledged, emergency.resolved; explorer.location.updated, explorer.health.updated, explorer.activity.updated; risk.updated; environmental.alert.created; notification.created. Add emergency.cancelled to match the cancellation lifecycle.

Shared envelope: eventId, eventType, occurredAt, entityId, explorerId when applicable, and a minimal typed payload. Authenticate the connection; authorize rooms server-side; avoid sensitive payload broadcast. After reconnect, refresh authorized snapshots/notifications. Invalidate/refetch TanStack Query entries; never independently recompute risk. Exact namespace, session renewal, payload DTOs and client generation are finalized with the gateway/OpenAPI implementation.
