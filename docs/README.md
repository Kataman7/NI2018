# Explorer Assist documentation

Status: documentation reviewed against both PDFs; implementation not started. Updated 2026-12-03.

This folder turns the provided subject and Explorer Assist idea into a coding plan. Everything describing applications, infrastructure, APIs, and tests is **planned**, not existing behavior.

| Document | Purpose |
| --- | --- |
| [PDF_CONFORMITY.md](PDF_CONFORMITY.md) | Source-by-source review, partial coverage and intentional adaptations |
| [phases/README.md](phases/README.md) | Ten detailed numbered phases, dependencies, checks and all 37 source tasks |
| [USER_GUIDE.md](USER_GUIDE.md) | Planned explorer/operator/admin guide; verified instructions deferred |
| [REQUIREMENTS.md](REQUIREMENTS.md) | Source evidence, scope, priorities, conflicts, coverage |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Stack intent, boundaries, integration decisions |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Ordered coding steps, dependencies, acceptance gates |
| [DATABASE.md](DATABASE.md) | Entities, relationships, schema gaps, integrity |
| [API.md](API.md) | Planned HTTP and real-time contracts |
| [UX_PLAN.md](UX_PLAN.md) | Build Web Apps design workflow and screen inventory |
| [RISK_ENGINE.md](RISK_ENGINE.md) | Explainability, missing data, scoring decisions |
| [SECURITY.md](SECURITY.md) | Authentication, authorization, privacy, emergency semantics |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Host-run apps, Compose services, operational plan |
| [TESTING.md](TESTING.md) | Functional, integration, security, browser acceptance |
| [PROJECT_STATE.md](PROJECT_STATE.md) | Honest progress and future handoff record |

Start future coding with Phase 1 / Step 0 after the user authorizes it. The phase folders expand the existing step table; they do not represent completed implementation. Root AGENTS.md governs all work. Docker Compose YAML, source code, package manifests, migrations, workflows, and generated design assets are intentionally future deliverables.
