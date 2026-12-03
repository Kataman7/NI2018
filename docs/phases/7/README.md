# Phase 7: Resources, virtual robots and Command Center

Status: **IMPLEMENTED AND LOCALLY VERIFIED**. Steps 16-17; B12-B13/F11/F13. Idea pp. 40-41, 51-53. [Phase index](../README.md).

## Entry gate and inputs

Phases 3-6 in default sequence; monitoring specifically needs location, activity, risk, notifications and SOS. Read [API](../../API.md), [database](../../DATABASE.md), [security](../../SECURITY.md), [UX](../../UX_PLAN.md), [risk](../../RISK_ENGINE.md), AGENTS and state.

## Ordered work and deliverables

1. **Step 16:** implement water/food/energy quantities/capacities/units, immutable transactional consumption history, configurable low-stock thresholds and persisted alerts. Reconcile trip provision requirements with known stock and revalidate readiness when stock changes.
2. Add virtual robot registration/status, optional location/battery and opt-in explicitly simulated updates. Deliver backend resources/robots and frontend corresponding features; no movement, hardware or rescue controls.
3. **Step 17:** implement assigned explorer list/map/details, dated activity/health/risk histories, emergency queue/actions and authorized real-time monitoring. Bound pagination and audit sensitive access; scope all aggregates and nested routes.
4. Decide last-report meaning, inactivity interval, suppression/recovery and internal escalation policy. Implement scheduled checks with durable deduplication and explicit recipient rules. Inactivity means missing reports; browser interaction does not establish consciousness or walking performance.
5. Deliver monitoring module/frontend Command Center, scoped DTO/events, versioned resource/inactivity rules and any required reviewed migration/contract updates.

## Recorded outcome

Stock contention, idempotency, threshold notifications, scope, and inactivity recovery/escalation passed isolated checks. IAB verified supplies, virtual simulation and assigned SOS. See [verification](../../VERIFICATION.md).

## Original acceptance checklist

- [ ] Concurrent consumption cannot make stock negative or lose history; unit/capacity validation and low-stock deduplication work.
- [ ] Insufficient or unknown provisions block affected readiness; stock changes cannot leave a falsely current ready state.
- [ ] Virtual robot status/location/battery carries visible MANUAL/SIMULATED provenance.
- [ ] Assigned operators manage SOS and see dated summaries; unassigned operators cannot discover private records via list/detail/history/map/aggregate/sockets.
- [ ] Controlled inactivity/recovery/escalation works once across retry/restart; revoking assignment removes active access.

## Handoff

Record exact thresholds/policies, concurrency/security checks, migrations/contracts and limitations in PROJECT_STATE. Automatic consciousness verification remains partial subject coverage. Next: [phase 8](../8/README.md); [shared rules](../README.md).
