# Verification record

Local verification used Node 26, pinned pnpm, Compose PostgreSQL 18.7 and the host applications. Tests created isolated random PostgreSQL databases and applied all migrations from empty.

| Check | Observed result |
| --- | --- |
| Locked packages | Frozen pnpm install, lint, TypeScript, backend and frontend builds, Prisma validation and Compose config passed. Vite still reports upstream Zod annotation and entry bundle warnings. |
| Integration | 18 passing tests cover sessions, expiry/replay, scoped reads and sockets, ownership, contextual risk, weather caching and failure states, SOS persistence and restart, schedules, readiness, stock, simulated robots and inactivity escalation. |
| Real browser | IAB checked desktop, tablet and phone. Synthetic users completed tasks, evaluated a blocked departure, consumed stock, ran a virtual simulation, and submitted, acknowledged and resolved SOS across roles. Administration and keyboard logout were observed. [Evidence](design/OPERATIONS_FIDELITY.md). |
| Isolated restore | All six migrations and a synthetic User row were dumped in custom format and restored with pg_restore into a new test database. Temporary databases and the protected archive were removed. |
| Local HTTPS staging | Caddy 2.11.9, verified against the release digest, proxied a fresh isolated backend and the static build. Tested a deep link, Swagger denial, readiness, secure refresh cookie, bearer API and authenticated Socket.IO. Smoke passed before and after backend restart. |
| GitHub workflow | The workflow is committed. Its commands were exercised locally. The hosted job and required branch protection have not been observed. |

Invalid port configuration failed at startup with the field name and without an environment dump. Live GPS permission, OS notification grant/denial, browser offline injection, a public TLS domain and production rollback remain unverified. The operational systemd unit is a Linux target example. The staging test ran host processes on the local Windows machine. No external emergency channel is connected.

Local reproduction: use the [setup](../README.md), then run `pnpm --dir backend test` after `pnpm --dir backend build`. Run `node scripts/recovery-check.mjs` with the local Compose database started. For the local HTTPS smoke, set `EXPLORER_CADDY_BIN` to the absolute path of a verified Caddy executable and run `node scripts/staging-check.mjs`. Both checks create and remove only their own isolated databases.
