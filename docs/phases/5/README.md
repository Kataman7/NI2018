# Phase 5: Persisted SOS and internal escalation

Status: **NOT STARTED**. Future Step 13; B9/F9. Idea pp. 37-38, 49-50, 68-69. [Phase index](../README.md).

## Entry gate and inputs

Phases 3-4 contracts and notification foundation. Missing current GPS/risk never blocks SOS. Read [API](../../API.md), [security](../../SECURITY.md), [database](../../DATABASE.md), [UX](../../UX_PLAN.md), [testing](../../TESTING.md), AGENTS and project state.

## Ordered work and deliverables

1. Freeze lifecycle/permissions, cancellation authority, terminal conflicts, explorer-scoped idempotency key/payload matching, reconciliation-by-key and retention rules.
2. Implement future `backend/src/emergencies`: transactionally persist incident, available immutable context, initial transition and notification/delivery records before confirming submission. Same key/payload returns the same record; different payload conflicts.
3. Implement assigned operator/admin acknowledgment/resolution, allowed cancellation and audit history, with authorized lifecycle events including cancellation. Provide a minimal operator action surface for end-to-end checking before the full phase 7 monitoring UI.
4. Decide versioned internal escalation timing, eligible recipients, retry bounds and deduplication. Implement durable scheduled escalation that survives restart. An external phone/SMS channel remains separately configured scope, never an inferred success.
5. Implement future frontend emergency feature: prominent accessible SOS, short confirmation, submitting/uncertain/persisted/acknowledged/resolved/cancelled states. Ambiguous response reconciles/retries using the same key. Show offline/not-submitted explicitly; never silently auto-send a delayed SOS.

## Observable completion

- [ ] Explorer confirms -> DB persists -> assigned operator receives -> authorized acknowledgment -> explorer sees status -> audited resolution.
- [ ] Duplicate clicks/retries produce one incident; key/payload conflict and ambiguous timeout reconcile correctly.
- [ ] Missing GPS/risk and denied browser notifications do not block online persistence; transaction failure cannot falsely confirm submission.
- [ ] Offline SOS stays not submitted; unauthorized transitions/terminal conflicts fail safely.
- [ ] Internal escalation survives retry/restart without duplicate incidents or unauthorized recipients.

## Handoff

Update API/OpenAPI and PROJECT_STATE with actual evidence, rule decisions, schemas and skips. Backend receipt, operator acknowledgment and rescue remain distinct. External escalation/provider confirmation is a recorded release limitation until implemented. Next: [phase 6](../6/README.md); [shared rules](../README.md).
