# Phase 5: Persisted SOS and internal escalation

Status: **IMPLEMENTED**. Step 13; B9/F9. Idea pp. 37-38, 49-50, 68-69. [Phase index](../README.md).

## Entry gate and inputs

Phases 3-4 contracts and notification foundation. Missing current GPS/risk never blocks SOS. Read [API](../../API.md), [security](../../SECURITY.md), [database](../../DATABASE.md), [UX](../../UX_PLAN.md), [testing](../../TESTING.md), AGENTS and project state.

## Ordered work and deliverables

1. Freeze lifecycle/permissions, cancellation authority, terminal conflicts, explorer-scoped idempotency key/payload matching, reconciliation-by-key and retention rules.
2. Implement `backend/src/emergencies`: transactionally persist incident, available immutable context, initial transition and notification/delivery records before confirming submission. Same key/payload returns the same record; different payload conflicts.
3. Implement assigned operator/admin acknowledgment/resolution, allowed cancellation and audit history, with authorized lifecycle events including cancellation. Provide a minimal operator action surface for end-to-end checking before the full phase 7 monitoring UI.
4. Decide versioned internal escalation timing, eligible recipients, retry bounds and deduplication. Implement durable scheduled escalation that survives restart. An external phone/SMS channel remains separately configured scope, never an inferred success.
5. Implement frontend emergency feature: prominent accessible SOS, short confirmation, submitting/uncertain/persisted/acknowledged/resolved/cancelled states. Ambiguous response reconciles/retries using the same key. Show offline/not-submitted explicitly; never silently auto-send a delayed SOS.

## Observable completion

- [x] Browser submission survives reload. API integration checks cover assigned acknowledgment, resolution and audit. Browser operator inbox was not exercised end to end.
- [x] Concurrent retries, payload conflict and reconciliation by key verified via API. Browser timeout injection remains unexercised.
- [x] Missing context does not block online persistence. Incident creation and notification records commit together. Browser notification permission is not part of the submission path.
- [x] Unauthorized transitions and terminal conflicts fail safely. Offline UI is implemented and its transport state was not exercised in IAB.
- [x] Persisted due state, concurrent worker calls, restart with an active incident, recipient scope and escalation stop verified.

## Handoff

Update API/OpenAPI and PROJECT_STATE with actual evidence, rule decisions, schemas and skips. Backend receipt, operator acknowledgment and rescue remain distinct. External escalation/provider confirmation is a recorded release limitation until implemented. Next: [phase 6](../6/README.md); [shared rules](../README.md).
