# Phase 9: System verification, CI and production recovery

Status: **LOCAL VERIFICATION COMPLETED**. Steps 19-20; X1-X3, D2, adapted D3-D4. Idea pp. 55-60. [Phase index](../README.md).

## Entry gate and inputs

Phase 8; production target and retention/recovery decisions before target-specific configuration. Read [testing](../../TESTING.md), [security](../../SECURITY.md), [deployment](../../DEPLOYMENT.md), [API](../../API.md), [UX](../../UX_PLAN.md), AGENTS and state.

## Ordered work and deliverables

1. **Step 19:** reuse feature checks and add missing cross-module failure journeys with isolated DB, provider doubles and controlled clock. Use two explorers, assigned/unassigned operators and admin in independent sessions. Cover IDOR/RBAC, abuse, validation, CORS, XSS, CSRF where applicable, rate limits and redacted errors/logs. Record findings and repair material failures.
2. Establish future CI with exact pnpm version, frozen frontend and backend lockfiles, format/lint/type checks, meaningful backend/frontend tests, builds, isolated migration and support Compose validation. Verify a failing required check blocks completion; no application Docker image build.
3. Browser/IAB first for real flows, phone/tablet/desktop, keyboard/focus, contrast and severity cues. Record a concrete reason before Playwright fallback. Inspect accepted concept and latest screenshot using view_image; keep at least five fidelity comparisons and resolve material deviations. Retain commands/results in future `docs/VERIFICATION.md`.
4. **Step 20:** choose host and prepare static frontend delivery plus host-run backend service, private Compose DB, safe secrets, HTTPS/proxy/API/WebSocket routing, SPA fallback, health/readiness, structured log rotation and error-tracking hooks. No app containerization.
5. Decide backup retention/protection and recovery objectives. Execute backup and restore into an isolated DB; exercise reviewed migrations, compatible rollback, host restart and staging health/API/socket/HTTPS checks. Deliver support configuration/runbooks only for the chosen target. Production rollout needs deployment authorization; preparation is not live deployment.

## Recorded outcome

Local locked checks, staging HTTPS and isolated restore passed. Hosted CI enforcement and the eventual public host remain unverified. See [verification](../../VERIFICATION.md).

## Original acceptance checklist

- [ ] Critical business/security and provider/offline/reconnect journeys pass; unresolved material failures block release.
- [ ] Locked install/build/type/lint/migration/Compose checks pass; observed failing required check blocks CI. Hosted CI remains unverified if not actually run.
- [ ] Responsive/accessibility and complete SOS workflow checks pass; no unresolved material fidelity deviation.
- [ ] Staging HTTPS/deep links/health/API/socket/restart work; protected backup restores into isolated DB; rollback/recovery has actual evidence.
- [ ] External-channel/offline limitations and any skipped checks are explicit release decisions, not hidden omissions.

## Handoff

Record actual environment, commands/results, security findings/skips, recovery evidence and limitations in PROJECT_STATE. A runbook alone cannot prove deployment or restoration. No security certification is implied. Next: [phase 10](../10/README.md); [shared rules](../README.md).
