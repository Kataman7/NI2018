# Planned security and emergency behavior

## Authentication and authorization

Use Argon2 hashes, short-lived access JWTs and rotating refresh sessions with hashed server-side identifiers and replay/revocation handling. Proposed browser transport: access token in memory, refresh token in Secure/HttpOnly cookie in production; configure SameSite/CSRF/origin protection to match the actual deployment. Do not persist long-lived credentials in localStorage. Finalize HTTP and Socket.IO token renewal together.

Public registration creates only EXPLORER. Elevated role creation, user disablement, assignments and settings require ADMIN. Explorers access their own records; operators access only currently assigned explorers. Check nested ownership, not just top-level route role. Apply permissions to HTTP, sockets, downloads/history and every aggregated dashboard. Redact password hashes, tokens, medical notes and precise GPS from ordinary logs.

Validate/allowlist DTO fields, bound pagination and payloads, apply rate limits to login and expensive endpoints, and design emergency abuse controls without hiding legitimate persisted status. Configure strict CORS, security headers, HTTPS and secrets outside version control; VITE variables are public configuration. Audit privileged changes and sensitive access without copying complete sensitive payloads into audit metadata.

## Emergency truthfulness

- User confirms SOS; frontend sends an idempotent request. Backend persists incident/context/transition and durable notification delivery record transactionally before confirming submission.
- In-app history and operator queues remain available even if push permission is denied or Socket.IO fails. Notifications are a delivery aid, not the record of acknowledgment.
- Backend acceptance, operator acknowledgment and emergency resolution are distinct displayed states. External rescue or phone-call completion is never inferred from any of them.
- On offline activation, clearly report that the emergency was not submitted. Do not silently queue and later auto-send a time-sensitive SOS as if immediate delivery occurred. Ambiguous timeout requires reconciliation with the same idempotency key.
- Location is optional and carries age/accuracy/source. Never block SOS because location or risk data is unavailable. Snapshot available context; do not substitute fictional coordinates.
- Configured inactivity warnings and demo risk thresholds are not proof of danger or medical incapacity. Automatic escalation policies must be explicit and auditable; external channels remain unconfigured until separately implemented.

## Privacy and retention

Store only data needed for the mission. Decide retention and deletion/archive rules for health, GPS, activity, emergency and audit records before production; do not invent legally mandated periods. Protect database backups and restrict restore access. Keep logs minimal and free of secrets. User disablement/assignment removal must invalidate affected access, including active socket subscriptions.

Security verification is part of each feature: ownership/IDOR, role escalation, assignment changes, expired/replayed credentials, socket authorization, duplicate SOS, invalid lifecycle transitions, CSRF where cookie flows apply, and sensitive error/log exposure. No security scan or legal compliance assessment is claimed in this documentation phase.
