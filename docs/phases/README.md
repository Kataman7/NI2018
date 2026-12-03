# Numbered implementation phases

Updated 2026-12-03. All phases are **NOT STARTED**. This plan satisfies the requested `docs/phases/1`, `2`, `3`, etc. structure. Current authorization remains documentation-only.

Read [AGENTS.md](../../AGENTS.md), [project state](../PROJECT_STATE.md), [requirements](../REQUIREMENTS.md) and [PDF conformity](../PDF_CONFORMITY.md) first. The [implementation table](../IMPLEMENTATION_PLAN.md) remains the canonical fine-grained step order. These phase documents expand it with inputs, deliverables, decisions and acceptance gates. Steps are numbered 0-21; phases are numbered 1-10.

The idea PDF's ten phases (pp. 29-30) are illustrative; its dependency graph (pp. 70-71) takes precedence. The phases below therefore move design acceptance and notification foundations earlier and complete the dashboard progressively. Their numbering is not identical to the PDF's phase numbering.

| Phase | Existing steps | Observable milestone |
| --- | --- | --- |
| [1. Decisions and design](1/README.md) | 0-1 | Compatible choices and accepted complete UI concepts |
| [2. Database and backend foundation](2/README.md) | 2-4 | Persistent DB, backend health/OpenAPI, validated migrations |
| [3. Identity and authenticated UI](3/README.md) | 5-7 | Secure sessions, assignments, notifications and responsive shell |
| [4. Explorer cockpit](4/README.md) | 8-12 | Position, weather, health and explainable risk |
| [5. SOS](5/README.md) | 13 | Persisted SOS, authorized acknowledgment and internal escalation |
| [6. Protocols and readiness](6/README.md) | 14-15 | Recurring tasks and authoritative departure blockers |
| [7. Resources and Command Center](7/README.md) | 16-17 | Inventory, virtual robots and assigned monitoring |
| [8. Complete integration](8/README.md) | 18 | Full cockpit, notifications, reconnect and admin workflows |
| [9. Verification and operations](9/README.md) | 19-20 | QA/CI and verified staging/recovery evidence |
| [10. Verified handoff](10/README.md) | 21 | Accurate technical docs, user guide and final report |

## Source task crosswalk

Every one of the 37 idea task IDs is mapped. Split tasks are complete only when all their mapped work and checks pass. All remain NOT STARTED.

| Source ID | Phase(s) | Existing step(s) / treatment |
| --- | --- | --- |
| B1 | 2 | 3: backend foundation |
| B2 | 2 | 4: schema and required integrity additions |
| B3 | 3 | 5: identity/ownership |
| B4 | 3 | 5: profiles, assignments, admin |
| B5 | 4 | 8: location/itinerary |
| B6 | 4 | 9: weather/environment |
| B7 | 4 | 10-11: health and risk trigger |
| B8 | 4 | 11: explainable risk |
| B9 | 5 | 13: SOS/internal escalation |
| B10 | 6 | 14: tasks/protocols |
| B11 | 6-7 | 15-16: readiness and resource integration |
| B12 | 7 | 16: resources/virtual robots |
| B13 | 4, 7 | 10, 17: early activity, then monitoring |
| B14 | 4, 8 | 12, 18: early dashboard contract, full integration later |
| F1 | 3 | 7: frontend scaffold |
| F2 | 1, 3 | 1, 7: concepts before implemented design system |
| F3 | 3 | 7: auth/session |
| F4 | 4, 8 | 12, 18: progressive cockpit |
| F5 | 4 | 8: browser navigation |
| F6 | 4 | 9: weather/environment UI |
| F7 | 4 | 10: health/activity UI |
| F8 | 4 | 11: risk presentation |
| F9 | 5 | 13: emergency UI |
| F10 | 6 | 14-15: tasks/checklists |
| F11 | 7 | 16: resources/robots UI |
| F12 | 3-8 | 6, feature steps, 18: gateway first, complete center/reconnect/browser notifications later |
| F13 | 7 | 17: assigned Command Center |
| F14 | 8 | 18: frontend integration |
| D1 | 2 | 2: adapted to Compose database only, apps on host |
| D2 | 9 | 19: adapted to pnpm CI/builds and support Compose validation |
| D3 | 9 | 20: adapted to host app delivery, HTTPS, private Compose DB |
| D4 | 9 | 20: backup/restore/monitoring/recovery |
| X1 | 2-9 | Feature checks plus 19: meaningful backend tests |
| X2 | 3-9 | Feature checks plus 19: critical frontend behavior |
| X3 | 9 | 19: integrated/security/browser checks, IAB first |
| X4 | 10 | 21: verified technical docs |
| X5 | 10 | 21: verified guide and final report |

## Execution and handoff rules

Default sequence: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10. Follow the actual step prerequisites inside each phase; independent work may proceed only when its own entry gates are met. This is not authorization to delegate or run multiple agents.

Complete one coherent step at a time. Update PROJECT_STATE with actual files, exact versions, contract/migration changes, commands/results, skipped checks and reasons, limitations and next inputs. Update API docs and OpenAPI together. Failed relevant checks block dependent work. Keep runnable milestones after scaffold. Feature checks happen throughout; phase 9 consolidates them. No blanket coverage target or unnecessary wrapper/markup tests.

Use pnpm exclusively, exact compatible dependencies, pinned packageManager and one shared pnpm-lock.yaml. Frontend/backend run on host; PostgreSQL and genuinely required supporting services use Compose. Exact scripts and commands are documented after they exist; this plan does not invent runnable setup commands. No calendar estimates are asserted without capacity/deadline information.

## Deferred extension backlog

These are outside the baseline and do not count as completed functionality.

| Extension | Prerequisites and decisions | Acceptance before claiming completion |
| --- | --- | --- |
| Persistent offline non-emergency queue | Stable contracts; eligible records, idempotency, privacy, per-user storage, expiry/conflicts and logout cleanup | Original observation times retained, sync once, conflicts shown, users isolated; SOS never silently queued |
| Installable PWA | Baseline complete; caching/update/storage strategy, secure deployment | Install/update and cached-view checks; stale/offline labels; no emergency delivery promise |
| External emergency escalation | Provider/channel, recipient/consent policy, secrets, retry/confirmation contract and operational owner | Provider-confirmed status, visible failure and auditable attempts; submission/acknowledgment/rescue distinct |
| Provider-calculated routing | Explicit scope, provider terms, route contract and unavailable-provider behavior | Source/age visible, failures tested, no guaranteed safe-route claim |

Automatic consciousness detection, diagnosis, physical sensors and real robot commands remain excluded. Partial vigilance coverage is recorded in the conformity review.
