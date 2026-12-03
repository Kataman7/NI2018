# Runtime, staging and recovery

The verified local setup runs Vite and Nest on the host with PostgreSQL in Compose on loopback. Follow the [README](../README.md). Use docker compose stop db to stop PostgreSQL while preserving its volume. The backend consumes NODE_ENV, PORT, DATABASE_URL, JWT_ACCESS_SECRET and FRONTEND_URL. A production build defaults to the page origin for API and WebSocket calls. Development defaults to localhost:3000.

## Linux host preparation

Use a dedicated explorer-assist service account and releases under /srv/explorer-assist. Install the pinned Node and pnpm runtimes and stage each package lockfile, generated Prisma client, backend build and static frontend build. Keep /etc/explorer-assist/backend.env readable only by the service operator and set HTTPS FRONTEND_URL exactly. Run the loopback-only Compose database from a protected directory with its own environment file. Install reviewed migrations before switching the application symlink.

Use the [systemd unit example](../ops/explorer-assist.service.example) with the installed Node path, and the [Caddyfile example](../ops/Caddyfile.example) with EXPLORER_HOST supplied to the Caddy service. Configure DNS, inbound HTTPS, journald retention and readiness monitoring for the actual site. Caddy serves frontend deep links, proxies API and Socket.IO, and hides Swagger externally. Test login, session renewal, a protected API, socket reconnect and staged SOS before release. Staging and production use separate credentials and databases.

## Backup and recovery

Draft demo objectives are a daily protected backup, no more than 24 hours of data loss, and restoration within 4 hours. Keep seven daily encrypted backups in protected off-host storage with restricted access. Validate the target retention and privacy policy before operational use. Restrict plaintext dump files with a private directory and umask 077, run pg_dump in custom format, encrypt before moving it off host, and remove the transient copy after validation.

Routine release rollback stops the new backend, resets the release symlink to the last verified build, and starts that build only if it is compatible with the applied schema. For incompatible changes, freeze writes, inspect migration history, restore a selected trusted archive into a fresh database, verify counts and critical read paths, then obtain the data-loss decision before cutting over. Keep the failed database available for investigation. Repeat readiness, scoped API and socket checks before reopening access.

The [verification record](VERIFICATION.md) records a fresh isolated restore and local HTTPS proxy smoke before and after restart. The Linux service unit, hosted workflow, public TLS and production recovery objectives remain to be validated in the eventual environment.
