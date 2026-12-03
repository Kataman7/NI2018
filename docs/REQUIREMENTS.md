# Requirements and source decisions

## Sources and authority

| Source | Reviewed content | Interpretation |
| --- | --- | --- |
| User request | Docs and AGENTS.md now; Karpathy and Build Web Apps; Docker Compose for services other than frontend/backend; pnpm; no unnecessary unit tests | Governs this delivery, package management, testing and infrastructure plan |
| NI2018.pdf, 2 pages, supplied from Downloads | Page 1: extreme-environment exploration scenario; page 2: portable cockpit, checklist/planning/tracking, remote life assistance | Attached challenge subject |
| Nuit de L'Info.pdf, 74 pages, supplied from Downloads | pp. 1-29 global contexts; pp. 30-62 B/F/D/X task prompts; pp. 62-71 handoff/dependencies; pp. 72-74 recommendations and coverage | Detailed Explorer Assist product proposal |

An earlier request referred to NI2016, while the supplied subject is NI2018.pdf and explicitly names Nuit de l'Info 2018. The current request explicitly identifies NI2018.pdf, so this review uses NI2018 as the confirmed subject. No 2016 subject was reviewed. The historical mismatch is retained here for traceability and is no longer a blocker for this plan.

Embedded commands such as "implement", "provide complete file contents", "start a new AI session", and "create Dockerfiles" are proposal content. They do not authorize execution. The PDF's frontend/backend container plan (pp. 23-25, 55-57, 63) is superseded by the user's host-run application constraint.

## Product intent

Explorer Assist is a responsive web cockpit that reduces an explorer's cognitive workload in extreme environments. It combines observations, tasks, equipment readiness, explainable risk, and communication with assigned Command Center staff. It supports smartphones, tablets, and desktops, not a native application.

| Subject requirement (NI2018 p. 2) | Planned response | Evidence of success |
| --- | --- | --- |
| Simple portable cockpit | Readable dashboard with current position, weather, risk, next task, readiness, SOS | Smartphone workflow usable with keyboard/touch; missing/stale states visible |
| Position, itinerary, current/forecast weather | Browser position, history, configured destinations, forecast adapter | Permission denial and provider failures handled; route capability honestly identified |
| Medical/technical protocols and recurring maintenance | Scheduled tasks, reminders, completion history | Recurrence generates once; required work has traceable completion |
| Packing and operational checks before departure | Equipment inventory, battery/status checks, trip-specific checklist | Missing, damaged, unchecked, or insufficient required equipment prevents readiness |
| Environmental danger alerts | External weather rules plus manual or simulated wildlife events | Alert records identify source and explanation; no claimed snake sensor |
| Activity/vigilance and headquarters awareness | Activity reports, configurable inactivity checks, assigned explorer monitoring | Inactivity warns about absent reports, not a diagnosis of unconsciousness |
| Assistance in a connected environment | Authenticated HTTP and Socket.IO with persisted records | Cross-explorer leakage denied and reconnect catches up |

## Scope and priorities

Core: authentication and three roles; assignments; profiles; cockpit; GPS; weather/forecast; environmental events; manual health/activity records; explainable risk; persisted SOS lifecycle; in-app notifications; tasks; equipment/checklists; Command Center monitoring; audit and admin essentials.

Next: water/food/energy inventory and consumption, explicitly virtual robot monitoring, full real-time integration, resilience, operational readiness. These are part of the full proposed product, not prerequisites for the first demo slice.

Later extension: installable PWA, IndexedDB non-emergency queue, external emergency escalation, provider-backed routing. Baseline still shows cached data age and explicit connectivity states. Full offline synchronization is not promised in the first release.

Excluded: physical sensors, wearables, real robot control, telephony claims without provider confirmation, clinically validated risk scoring, diagnosis, automatic proof of consciousness, guaranteed emergency delivery, and invented optional competition challenges.

## Decisions to resolve at the relevant step

- Exact compatible dependency versions: verify before scaffold; do not assume PDF release claims are accurate.
- Weather: Open-Meteo is the idea document's candidate, pending current API/usage review. No provider account or key is assumed.
- Map tiles and routing: verify attribution, usage limits, availability, and whether actual route calculation is needed. A line between points is not a validated safe route.
- Risk: scoring weights, factor thresholds, freshness windows, minimum input set, inactivity interval, and escalation policy require an explicit versioned demo configuration before implementation.
- Trip readiness: define duration, difficulty, quantities, battery requirements, and validity windows before implementing readiness.
- Production host, retention periods, escalation provider, language of UI copy, and branding remain unspecified. Default planning copy is English; no final visual design is accepted yet.

## Reviewed conformity and phase plan

See [PDF_CONFORMITY.md](PDF_CONFORMITY.md) for the source-by-source assessment and intentional differences, and [phases/README.md](phases/README.md) for the full numbered execution plan. Coverage means planned scope, not implemented or verified functionality. Automated consciousness/vigilance verification in the subject is only partially addressed by activity reports and inactivity warnings. The camera is a smartphone capability example, not a separately specified capture workflow; no camera feature is promised.
