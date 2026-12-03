# Phase 1: Decisions and accepted design

Status: **COMPLETE** (2026-12-03). Future Steps 0-1; F2 preparation. Idea pp. 14-22, 72-74. [Phase index](../README.md).

## Entry gate and inputs

Future coding/design authorization is required. Read root AGENTS.md and project state, then [requirements](../../REQUIREMENTS.md), [architecture](../../ARCHITECTURE.md), [API](../../API.md), [UX plan](../../UX_PLAN.md) and [conformity review](../../PDF_CONFORMITY.md).

## Ordered work and deliverables

1. **Step 0:** inspect actual files and governing skills. Verify exact compatible runtime, pnpm, framework, ORM, PostgreSQL and frontend dependencies using official sources. Record peer/runtime requirements and source URLs in future `docs/DEPENDENCIES.md`. PDF versions are proposals. No installation before this decision gate.
2. Settle API envelope, browser token/cookie/CSRF transport, socket renewal, UTC/timezone convention, initial retention/deletion policy and provider/routing scope in future `docs/DECISIONS.md`; amend API/architecture docs. Risk/readiness coefficients may wait until their feature gate.
3. **Step 1:** read installed frontend-app-builder instructions; settle UI language and branding. Generate complete cockpit, SOS lifecycle, departure and Command Center Image Gen concepts plus necessary mobile/detail/error/offline states when authorized.
4. Establish the accepted concept explicitly before frontend code. Extract typography, tokens, copy, icons, assets, component families and responsive rules into future `docs/design/` specifications and a fidelity ledger. A draft palette is not acceptance.

## Observable completion

- [x] Exact compatibility decisions have official evidence; no contradictory peer/runtime requirements.
- [x] Every primary workflow and critical state has a concept or explicit state specification.
- [x] Accepted concept paths/copy are recorded; extracted rules are sufficient for implementation.
- [x] Remaining feature decisions have an owner/gate; no invented provider or risk claims.

## Handoff

Update PROJECT_STATE with decisions, sources, files and actual checks. No code, schema or generated asset exists from the present documentation task. Phase 2 needs foundation decisions; phase 3 also needs accepted design. See the [shared execution rules](../README.md).
