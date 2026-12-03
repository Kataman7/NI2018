# Foundation decisions

2026-12-03: user authorized phases 1-3 and requires shadcn/ui. English copy and the proposal's dark navy cockpit are implementation defaults. Accepted design references and extraction are recorded separately before UI implementation.

- Modular NestJS monolith; React/Vite host processes, Compose PostgreSQL only. No application containers, queue broker or production rollout.
- Success `{ data, meta? }`; errors `{ error: { code, message, details? }, requestId }`. UTC ISO timestamps, UUID identifiers, bounded cursor pagination (default 25, max 100).
- Access JWT: 15 minutes, held in browser memory, includes user/session identity. Every request/socket checks active user and unrevoked session. Refresh: random 256-bit opaque token in HttpOnly SameSite=Strict cookie, SHA-256 hash in DB, seven-day absolute family expiry. Rotate atomically; replay revokes family. Production cookie Secure. Logout revokes family and disconnects sockets.
- Cookie mutations require exact configured Origin and JSON request; CORS allows only that origin with credentials. Browser refresh is single-flight. Local development is loopback; HTTPS required in production.
- Socket uses access token in handshake auth, server-selected user and assigned-explorer rooms. No client join API. Access rechecked on every event, token expiry and periodic permission refresh. Revocation actively disconnects affected connections. Reconnect refetches authorized HTTP snapshots; no event replay claim.
- Public signup only creates EXPLORER and profile; no role input accepted. Admin/operator provisioning uses an explicit local CLI, no default credentials. Admin manages active assignments and user disablement; sensitive access is audited without payload copying.
- Soft-disable users; restrict deletion of histories and owned records. No automatic purge in this development foundation. Production retention approval and purge implementation are prerequisites for production, not silently invented legal periods.
- Recurrence initial schema supports NONE/DAILY/WEEKLY with IANA timezone; actual scheduling/readiness/risk features wait for later phases. Unavailable inputs stay null; physical observations are never fabricated.
- Notification/delivery foundation uses PostgreSQL rows, bounded retries and one backend worker. Socket emission means emitted, not read/delivered to a human. Persistent notification history remains authoritative.
- Weather/map candidates stay behind later provider review; no provider account or routing implementation in phases 1-3.
