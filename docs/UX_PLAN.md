# Frontend design and interaction plan

No accepted concept, generated asset, or implemented screen exists. Follow the installed Build Web Apps frontend-app-builder skill when visual work is authorized; this document defines the brief and verification scope only.

## Visual brief

Product: Explorer Assist, a task-oriented cockpit rather than a marketing page. The source idea proposes a dark high-contrast interface with large readable metrics and restrained motion. Proposed source palette: background #0B1220, surface #111C2E, secondary #19263A, primary #22C55E, warning #F59E0B, danger #EF4444, information #38BDF8, text #F8FAFC, muted #94A3B8. Validate contrast in actual use; these are draft tokens, not an accepted design.

Keep position age, risk confidence, active incidents and the next required action prominent. Avoid decorative metrics, unnecessary card grids, background glows, generic marketing heroes or invented eyebrow badges. Severity uses text/icon as well as color. Proposed copy and language remain subject to design decisions; do not invent scientific claims.

## Screen inventory

| Surface | Required states and interactions |
| --- | --- |
| Login/register/session | Valid/invalid submission, loading, expired session, refresh failure, logout |
| Explorer cockpit | Current summaries, unknown/stale/manual/simulated data, loading/error, active emergency, next task and readiness blockers |
| Navigation | Permission request/denial, position accuracy/age, map failure, destinations and itinerary without unsupported safety claims |
| Weather/environment | Current/forecast, provider failure/stale cache, manual danger report, source-labeled alerts/history |
| Health/risk | Manual record form, validation/history, score/factors/recommendations, unavailable assessment and stale inputs |
| Emergency | Visible SOS, short accessible confirmation, pending/uncertain/persisted status, acknowledgment, resolution, cancellation rules, offline warning |
| Tasks | Daily list, due/overdue, create/edit/complete, recurrence and reminder visibility |
| Equipment/checklists | Equipment status/battery, trip requirements, item verification, progress and concrete readiness blockers |
| Resources/robots | Quantity/capacity/history, low stock, clearly virtual and simulated robot data |
| Command Center | Assigned explorer list/details, last activity, risk freshness, emergency queue, acknowledge/resolve; empty/unassigned states |
| Profile/admin/notifications | Own profile, users/assignments/settings/audit, unread/read states, supplementary browser notification opt-in/granted/denied/unsupported states and permission errors |

Public routes: /login, /register. Explorer routes: /dashboard, /navigation, /weather, /environment, /health, /risk, /tasks, /equipment, /checklists, /resources, /robots, /emergency, /profile. Staff routes: /command-center, /command-center/explorers, /command-center/explorers/:id, /command-center/emergencies, /command-center/monitoring. Admin routes: /admin, /admin/users, /admin/settings, /admin/audit-logs. Route guards are UX; backend remains authoritative.

## Design-to-implementation sequence

1. Generate readable Image Gen concepts for the complete primary cockpit, departure flow, emergency lifecycle, and Command Center; add mobile and dense-detail concepts as necessary. Keep one coherent design system and required content.
2. Establish the accepted concept and record its path/copy/states before frontend code. Do not treat this planning document as visual acceptance.
3. Extract typography, color/spacing/radius tokens, semantic severity states, component families, icon inventory, asset/media treatment, and responsive layout rules. Generate only necessary standalone assets; real controls remain native HTML/React.
4. Implement shell and features through reusable components with a small composition root. Server state stays in query caching; business decisions stay in the API.
5. Use Browser/IAB for real flows at desktop, tablet and phone sizes; fallback only with a recorded reason. Compare concept and latest render with view_image, including copy, hierarchy/layout, typography, palette, icons/assets and spacing. Maintain a fidelity ledger and repair mismatches before handoff.

## Accessibility and resilience

Semantic landmarks and headings, visible focus, labeled forms, keyboard operation, readable contrast, screen-reader announcements for meaningful changes, reduced motion, and comfortable touch targets. SOS must remain reachable on a small screen and work without notification permission. Dialog focus returns correctly. Show loading, empty, retryable error, stale and offline states without erasing known data or falsely confirming delivery.
