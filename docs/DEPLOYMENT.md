# Supporting services and deployment plan

No Compose file, Dockerfile, service, build, deployment or database has been created or started. This is the intended infrastructure boundary required by the user.

## Development topology

| Component | How it will run | Planned local address |
| --- | --- | --- |
| React/Vite frontend | Host pnpm process | localhost:5173 |
| NestJS backend | Host pnpm process | localhost:3000 |
| PostgreSQL | Docker Compose db service | 127.0.0.1:5432 binding to container port 5432 |
| Test PostgreSQL | Isolated Compose profile/service or isolated database | Separate port/database/volume, never development data |

The host backend DATABASE_URL uses 127.0.0.1, not Docker's internal db hostname. Container-to-container tools use the Compose service name. Verify chosen ports are free and document overrides. Bind the development database to loopback only, with credentials in ignored local environment configuration and a named persistent volume. Add health checks, restart policy and a pinned verified image. Confirm the selected PostgreSQL image's documented data directory before configuring the volume.

No frontend/backend Compose service and no frontend/backend Dockerfile. Do not install native PostgreSQL as a fallback. Add other supporting services only for demonstrated needs, then run them with Compose. Initial scope needs no Redis, broker, MinIO, admin dashboard or observability stack.

## Future setup order

1. Verify Docker/Compose and agreed runtime versions; prepare ignored environment files from safe examples.
2. Validate Compose, then start only db and wait for its health check.
3. Install backend locked dependencies; generate Prisma client; apply development migrations and explicit demo seed; start host backend.
4. Install frontend locked dependencies; point its API/socket configuration to the host backend; start host frontend.
5. Verify health, database readiness, login, dashboard and an authorized Socket.IO connection.

Future command intent: docker compose config, docker compose up -d db, and docker compose ps. Use pnpm for all application installs and scripts; CI uses pnpm install --frozen-lockfile against the committed pnpm-lock.yaml. Pin the pnpm version in packageManager. Exact package script names and migration commands will be recorded after scaffold; none are asserted to exist now. Normal shutdown stops host apps and uses docker compose stop. Do not use volume-removal flags as routine cleanup.

## Environment contract to finalize

Backend: NODE_ENV, PORT, DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, token lifetimes, FRONTEND_URL and provider-specific weather configuration only if required. Frontend: VITE_API_URL, VITE_SOCKET_URL and map tile configuration. Define VITE_API_URL as the backend origin; centralized client appends /api/v1 exactly once. Never put private keys or database credentials in VITE variables.

## Production preparation

Choose the host before writing deployment config. Plan frontend static build serving and a managed host backend process/service outside Compose. Supporting PostgreSQL remains private in Compose on the chosen host. A support reverse proxy may use Compose if needed, but it must not become an application container; serving the frontend build directly remains a host concern under this plan. Route /api/v1 and /socket.io to the backend with HTTPS/WebSocket support, and configure SPA deep-link fallback in the static host.

Separate liveness from database readiness; use structured redacted logs and rotation. CI validates exact locked installs, type/lint/test/build, migrations against isolated PostgreSQL and Compose config. It does not build application Docker images.

Before production: create backup/retention and isolated restore procedures, protect backup secrets/data, review migration reversibility and rollback compatibility, and verify proxy/API/socket/HTTPS behavior in staging. A rollback restores the prior host application release and compatible schema; database restore requires a deliberate recovery decision. Record actual commands and outcomes before claiming deployment or recovery success.
