# Phase 4: Location, environment, health, risk and cockpit

Status: **IMPLEMENTED**. Steps 8-12; B5-B8, F4-F8, early B13 activity and B14 dashboard. Subject p. 2; idea pp. 33-37, 45-49. [Phase index](../README.md).

## Entry gate and inputs

Phase 3. Verify provider official API/terms before integration and freeze versioned demo risk configuration before scoring. Read [API](../../API.md), [risk engine](../../RISK_ENGINE.md), [UX](../../UX_PLAN.md), [database](../../DATABASE.md), [requirements](../../REQUIREMENTS.md), AGENTS and project state.

## Ordered work and deliverables

1. **Step 8:** freeze destination/itinerary contracts; implement browser geolocation, validated ingestion/history, accuracy/age, permission/unavailable states, map attribution/tiles and configured camp/helisurface/waypoints. Define browser-fix provenance consistently without implying server hardware measurement. Deliver backend locations/itinerary boundary and frontend navigation feature. Provider-calculated routing is separately scoped; a connecting line is not safe navigation.
2. **Step 9:** implement weather provider interface, current/forecast issue/valid times, timeout/rate-limit handling and last-success cache. Add manual danger reporting, configurable environmental alerts and scoped persisted notifications/events. Deliver backend weather/environmental and frontend weather/environment features and DTOs.
3. **Step 10:** implement manual optional health measures/activity, explicit units/scales, validated timestamps, history, scoped events and recalculation hook. Deliver health/activity API and forms/charts. Complete hook integration in step 11 rather than claiming nonexistent risk evaluation.
4. **Step 11:** define exact unvalidated demo factor coefficients, weights, normalization, rounding, freshness/minimum inputs and rule version. Implement deterministic backend snapshot evaluation, persisted factors/input references/recommendations, null insufficient-data result and history. Reevaluate on writes and scheduled ageing/inactivity. Frontend renders backend risk; it never recomputes it.
5. **Step 12:** establish minimal scoped dashboard OpenAPI contract before its consumer. Aggregate actual dated position/weather/health/risk; future task/readiness/resource/robot sections show unavailable until their feature phases, with emergency entry/status reflecting current availability. Deliver backend dashboard and frontend cockpit modules.

## Observable completion

- [x] Manual location, invalid coordinates/timestamps, dated history and map attribution verified. Device GPS permission states and live tile failure remain unexercised.
- [x] Provider timeout/rate limit preserves successful dated data; forecast timing/provenance and manual hazard labels remain visible.
- [x] Invalid health units/ranges fail; histories remain; relevant observations trigger backend risk evaluation.
- [x] Focused tests cover determinism, category boundaries, normalization/rounding/clamping, missing/stale/future inputs, concurrent updates and config changes.
- [x] Real browser cockpit shows backend values and missing/stale/error states on phone/tablet/desktop.

## Handoff

Record provider terms/config decisions, contracts/migrations, real checks and screenshots in PROJECT_STATE. No diagnosis, automated wildlife sensing, consciousness inference or safe-route guarantee. Next: [phase 5](../5/README.md); apply [shared rules](../README.md).
