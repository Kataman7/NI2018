# Phase 4–5 implementation decisions

2026-12-03. User authorized these phases; later feature phases and production release remain outside scope.

## Location and providers

- Browser geolocation is an EXTERNAL client-reported fix, never a server-verified sensor. Manual and simulated entry remain explicit. Observation timestamps must be within the previous 30 days; future timestamps are rejected. Location is stale after 15 minutes. Ownership is mandatory for writes; staff reads require assignment or ADMIN and are audited.
- Destinations are ordered CAMP, HELISURFACE or WAYPOINT records, capped at 100 per explorer. Coordinates and ordering are editable. Map markers and an ordered destination list do not calculate a route or guarantee safe navigation.
- Leaflet 1.9.4, official stable API, is used without a React wrapper. Standard [OSM tiles](https://operations.osmfoundation.org/policies/tiles/) use visible attribution, browser referrer/cache behavior and no prefetch/offline downloads. Tile availability is best effort; coordinate text remains available when tiles fail. Loading the map contacts the tile provider for the visible area.
- [Open-Meteo](https://open-meteo.com/en/docs) free API is for this noncommercial demo under its [terms](https://open-meteo.com/en/terms). A user-triggered refresh sends the explorer's last recorded coordinates. Attribution is visible. No account/key is assumed; commercial deployment needs its own provider review.
- Weather refresh: eight-second timeout, durable five-minute minimum interval per explorer, fifteen-minute backoff after provider rate limit. Preserve last successful data and show attempt outcome separately from observation freshness. Current weather is model output, not a physical measurement. Forecast issuedAt means retrieval time because actual model issue time is not provided by this API; validAt is the forecast instant. Units are Celsius, percent, km/h and mm. No API failure fabricates zero or normal values.

## Risk policy: demo-v1

Unvalidated application decision support. No diagnosis or consciousness inference. Exact formula and test cases are in RISK_ENGINE.md and backend/src/field/risk-engine.ts. Rule changes require a new version. Scores are computed only by the backend from a serialized per-explorer snapshot and append history. A minute schedule ages observations even when no writes arrive.

## SOS policy: internal-v1

- Explorer confirms SOS. Transaction stores incident, immutable available context, initial transition, audit and notification delivery rows before returning. Missing location, weather or risk never blocks submission.
- Explorer-scoped UUID key plus canonical message hash provides idempotency. Same payload/key returns the incident; different payload conflicts. GET by key reconciles ambiguous delivery. A client retains only its key/message draft in sessionStorage for recovery; logout/account changes must not expose another user's draft. No background delayed submission.
- ACTIVE → ACKNOWLEDGED → RESOLVED by an active assigned operator or ADMIN. Explorer owner or ADMIN may cancel ACTIVE with a reason. Cancellation after acknowledgment and terminal conflicts are rejected. Every transition is audited. Repeating the same transition is safe.
- Internal escalation is due 2, 5 and 10 minutes after creation while ACTIVE. Recipients are currently assigned active operators and active admins. Each attempt is durable, claimed transactionally, and creates deduplicated recipient notifications. Three attempts maximum. This is internal notification escalation only; emission does not mean a human read it or that rescue is dispatched.
- Existing sensitive data remains retained with restricted access; no purge/retention job is introduced before production policy is approved. No external phone/SMS/dispatch service is configured.
