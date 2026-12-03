# Planned verification and acceptance

No application tests, builds, migrations or service checks ran during this documentation-only delivery. Future implementation requires evidence appropriate to each feature, not coverage percentages alone. Do not add unnecessary unit tests: skip trivial wrappers, framework behavior, implementation details, simple markup, and reversible low-impact changes. Favor focused business-rule, regression, integration or end-to-end checks according to actual risk; do not test the same behavior repeatedly at every layer without a reason. Run application checks through pnpm.

| Area | Meaningful acceptance cases |
| --- | --- |
| Database/Compose | Fresh isolated migration, FK/unique/check constraints, persistence through restart, restore into separate database |
| Identity | Registration cannot grant staff/admin; login failure; access expiry; refresh rotation/replay/logout; disabled user denied |
| Ownership | Explorer A cannot access B; unassigned operator denied; assignment removal affects HTTP/socket; nested checklist/equipment IDs checked |
| Location/weather | Bounds, denied permission, missing accuracy/position; provider timeout/rate limit, stale cached observation, forecast times and source labels |
| Health/activity/risk | Invalid values/units, preserved history, recalculation, fixed evaluation time, category boundaries, insufficient/stale inputs, explainable contributions |
| SOS | Confirmation -> persistence -> operator queue -> acknowledgment -> resolution; location absent; denied push; duplicate key; response timeout reconciliation; illegal transitions; offline not submitted |
| Tasks/checklists | CRUD/completion, due timezone, overdue, recurrence retry/restart, missing/damaged/stale/insufficient required gear, authoritative readiness |
| Resources/robots | Bounds and concurrent stock consumption; low-stock warning; explicitly simulated robot state; no real command controls |
| Notifications/monitoring | Persist before emit, retry deduplication, authorized room scope, reconnect snapshot refresh, inactivity warning without medical claims; browser notification granted/denied/unsupported fallback; durable internal escalation |
| UI | Loading/empty/error/stale/offline states, keyboard/focus/dialog behavior, responsive layouts, accessible severity text and touch targets |
| Operations | Health/readiness, redacted logs, actual backup/restore, HTTPS/proxy/socket routing, rollback procedure validation |

Backend tests: Jest unit tests for deterministic rules, Supertest API/integration tests with isolated PostgreSQL, controlled clock for schedules and risk, provider test doubles for network failures. Frontend: Vitest/Testing Library for critical form/state behavior and API boundaries. Do not write tests that merely restate implementation markup.

Full workflow acceptance uses at least two explorers, one assigned and one unassigned operator, and an admin with explicit test fixtures. Run explorer and operator in independent sessions for emergency and revocation checks. Simulated fixtures must never appear as live production data.

Browser/IAB is the first choice for visual and workflow inspection under Build Web Apps. Use Playwright only if unavailable/unreliable with the reason recorded. Check phone, tablet and desktop, plus accepted concept dimensions where practical. Inspect concept and rendered screenshot using view_image and record at least five concrete comparison points: copy, layout, type, color, icon/media treatment, or spacing. Functional tests do not replace visual fidelity review.

CI after implementation: locked dependency install, format/lint/type checks, meaningful unit/component/API tests, migration validation, application builds, Compose validation and critical integration journeys. Exact commands depend on created package scripts and must be documented after verification. Failed checks block dependent task completion; explicitly record skips and limitations.

Documentation checks now: verify all planned documents exist, internal links resolve, task coverage is mapped, sources/conflicts are explicit, and no implementation/configuration files were created. These checks validate the plan's consistency, not whether the future app works.
