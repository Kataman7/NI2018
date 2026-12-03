# Phase 8: Complete integration and live notifications

Status: **IMPLEMENTED AND LOCALLY VERIFIED**. Step 18; B14/F12/F14. Idea pp. 41-42, 52-54, 66-71. [Phase index](../README.md).

## Entry gate and inputs

All baseline feature slices through phase 7. Read [architecture](../../ARCHITECTURE.md), [API](../../API.md), [security](../../SECURITY.md), [UX](../../UX_PLAN.md), [testing](../../TESTING.md), AGENTS and state.

## Ordered work and deliverables

1. Review module dependencies, transactions, ownership, bounded pagination and useful indexes/query behavior. Align schema, DTO/OpenAPI and frontend types, envelopes, units and timestamps. Generate a typed API client if it reduces contract drift; avoid duplicate definitions.
2. Finish dashboard task/readiness/resource/robot/emergency joins, notification center, admin user/assignment/settings/audit screens and profile flows. All controls/routes have real authorized behavior.
3. Centralize authenticated Socket.IO handling; remove duplicate listeners, invalidate/refetch TanStack Query data and refetch authorized snapshots after reconnect. Handle token renewal, logout/disablement, assignment revocation and user-specific cache cleanup.
4. Complete notification read/unread and task reminder behavior. Implement supplementary browser notification opt-in and granted/denied/unsupported states. Keep notification history as server state rather than duplicating it in Zustand.
5. Standardize loading/empty/error/stale/offline states and retain last-success data. Check every role and responsive layout; inspect concept/latest render with view_image, record at least five concrete comparisons and repair fidelity gaps.

## Recorded outcome

Cockpit and role screens are integrated. Access changes invalidate scoped data. IAB verified the three roles. OS notification permissions remain unexercised. See [verification](../../VERIFICATION.md).

## Original acceptance checklist

- [ ] All baseline B1-B14/F1-F14 work is integrated; no fake metrics/dead controls or client-side business-rule duplicates.
- [ ] Disconnect/reconnect, token expiry, logout and assignment removal cannot leak data or leave another user's cache visible.
- [ ] Browser notifications work when supported/granted; denial preserves in-app history and SOS workflows.
- [ ] Multi-user core journeys pass; concept/render copy, layout, typography, colors, icons/assets or spacing have recorded comparison evidence.
- [ ] Final DTO/event/schema changes update consumers, OpenAPI and docs together.

## Handoff

Record integrated contracts, actual checks, screenshots/fidelity ledger and limitations in PROJECT_STATE. Snapshot recovery is baseline, not guaranteed event replay or persistent offline access across reload. PWA/queue/external escalation remain the [extension backlog](../README.md). Next: [phase 9](../9/README.md).
