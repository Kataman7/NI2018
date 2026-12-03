# Phase 6: Protocols, equipment and departure readiness

Status: **IMPLEMENTED AND LOCALLY VERIFIED**. Steps 14-15; B10-B11/F10. Subject p. 2; idea pp. 38-39, 50-51. [Phase index](../README.md).

## Entry gate and inputs

Phase 3 is the technical prerequisite; phase 5 precedes this in the default sequence. Read [API](../../API.md), [database](../../DATABASE.md), [UX](../../UX_PLAN.md), [testing](../../TESTING.md), [requirements](../../REQUIREMENTS.md), AGENTS and state.

## Ordered work and deliverables

1. **Step 14:** implement owned task CRUD, categories/priorities, due/overdue and completion history. Decide a small recurrence subset, named timezone/daylight-saving behavior, occurrence identity, edit/delete semantics and reminder policy before schema freeze. Persist scheduling/reminders with the notification foundation.
2. **Step 15:** implement equipment/status/battery/verification provenance and owned checklist items. Define trip departure/duration/difficulty, quantities/units, communication/security gear, connector compatibility entries, battery minimums and check freshness. Unknown suitability remains a blocker. Never invent clinical protocol content.
3. Compute readiness server-side from current trip and equipment inputs, with explicit blockers/rule version and revalidation at finalization. Item completion percentage is distinct from readiness. Define water/food requirements now; integrate actual stock in phase 7 rather than pretending it is known.
4. Deliver future backend tasks/equipment/checklist boundaries, frontend task/equipment/checklist flows, recurrence constraints, readiness API and synchronized OpenAPI/docs.

## Recorded outcome

Task scheduling, protected equipment references and readiness blockers passed isolated checks. IAB verified task completion and the phone departure flow. See [verification](../../VERIFICATION.md).

## Original acceptance checklist

- [ ] Create/edit/complete/overdue work; ownership and nested checklist/equipment references are enforced.
- [ ] Controlled-clock recurrence/reminders generate one occurrence across retry, restart and scheduler contention, including documented timezone edge cases.
- [ ] Missing/damaged/stale/unchecked/insufficient or inadequately charged required equipment blocks readiness even when all UI checkboxes are checked.
- [ ] Duration/difficulty changes recompute requirements; connector checks and unknown states stay visible.
- [ ] Mobile and keyboard users complete the departure flow and understand concrete blockers.

## Handoff

Record exact demo readiness/quantity/charge/freshness rules and recurrence decisions, migrations/contracts and checks in PROJECT_STATE. Readiness is declared verification and decision support, not physical certification. Next: [phase 7](../7/README.md), including provision stock integration; [shared rules](../README.md).
