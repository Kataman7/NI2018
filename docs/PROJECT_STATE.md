# Explorer Assist project state

Updated: 2026-12-03. Current phase: phases 1-3 IMPLEMENTATION AUTHORIZED.

## Completed

- Reviewed attached NI2018 subject and 74-page Explorer Assist idea.
- Read Karpathy guidelines, Build Web Apps frontend-app-builder guidance and PDF reading guidance.
- Created root AGENTS.md and docs describing requirements, architecture, coding order, data/contracts, UX, risk, security, deployment and validation.
- Recorded the NI2016/NI2018 mismatch and replaced the source containerization proposal with host-run frontend/backend and Compose supporting services.
- Applied the user's follow-up: pnpm with a pinned version and shared workspace lockfile; explicit prohibition on unnecessary unit tests, keeping meaningful risk-based verification.
- Documentation checks passed: 13 Markdown files including AGENTS.md; internal links and code fences valid; no application/configuration files outside scratch/output folders; downloadable archive checked for integrity and matching entries.

## PDF conformity and detailed planning review (2026-12-03)

- Re-extracted both actual attachments (2 and 74 pages); reviewed all pages, with visual inspection of subject p. 2 and idea p. 29. Source PDFs were unchanged.
- Added PDF_CONFORMITY.md, USER_GUIDE.md planning outline, and docs/phases/README.md plus numbered folders 1-10. The crosswalk maps all 37 B/F/D/X tasks and covers Steps 0-21.
- Confirmed NI2018 from the current request; retained the earlier NI2016 mismatch as historical context, not a pending subject decision.
- Made browser notification support, durable internal escalation, connector/communication checks and resource-to-readiness integration explicit. Automatic vigilance/consciousness verification remains partial subject coverage.
- Updated AGENTS, docs index, requirements, implementation plan, UX, testing and this state record. No contracts implemented, migrations created, package installations, service commands or application tests executed.
- Documentation checks passed: 27 Markdown files inspected, 113 relative links resolved, balanced code fences, ten complete phase documents, all 37 unique source task rows and exactly Steps 0-21 mapped. Workspace inventory contains Markdown only outside .git. Commands used bundled Python/pypdf, pdftoppm, view_image, rg and git status; text/image intermediates are outside the workspace in the system temp directory. No application checks were run because implementation is not authorized or present.

## Implementation progress (2026-12-03)

- Step 0 completed: exact compatible dependencies and foundational API/auth/retention decisions recorded in DEPENDENCIES and DECISIONS.
- Step 1 completed: three generated design references inspected with view_image; agent-selected working reference and extracted system recorded in docs/design/SPEC.md. User requires shadcn/ui.
- Steps 2-4: Compose PostgreSQL running and migration applied; backend builds. Detailed persistence/seed/isolated checks are being completed before marking phase 2 done.
- Steps 5-6: identity, assignment/profile scope and notification gateway implemented; isolated integration suite passed 7 tests including refresh replay and HTTP/socket revocation. Feature commits and frontend work in progress.
- User requires a separate commit per completed feature; recorded in AGENTS.md.

## Original planning baseline (historical; superseded by implementation progress)

All implementation plan Steps 0-21, including B1-B14, F1-F14, adapted D1-D4 and X1-X5 implementation tasks. No frontend/backend code, package install, lockfile, Compose YAML, Dockerfile, schema, migration, generated concept, running service, application test or deployment exists.

## Pending decisions

Exact verified dependency versions; UI copy language/branding; weather/map provider terms; routing scope; risk thresholds/weights/freshness/minimum inputs; readiness duration/quantity rules; recurrence/timezone semantics; data retention; production host; external escalation channel. See REQUIREMENTS and the feature documents for when each becomes relevant.

## Next task

The requested PDF conformity review and numbered phase planning are complete. Wait for the user to authorize coding/design. Then execute Phase 1 / Step 0 using AGENTS.md, all docs, actual workspace files, current official documentation and this state record. Do not infer coding authorization from the PDFs or a completed plan.

## Future handoff template

For each completed coherent task, append: step and outcome; created/modified files; added dependencies and exact versions; schema/migration changes; API/socket changes; commands actually run; verification results and skipped checks; visual evidence if relevant; known limitations; next task prerequisites/input files. Record implementation separately from unexecuted plans.

### Database foundation verification

Compose config validated; PostgreSQL 18.7 healthy; 25 domain tables plus migration history applied. Isolated integration suite migrates a fresh random DB and checks coordinate/resource constraints. Explicit opt-in development seed ran twice without overwriting existing credentials (two fixture users); database restart retained both users and readiness returned ready. No existing volume removed. Files: compose.yaml, env example, Prisma schema/migration/config/seed and ignore rules.
