# Planned database model

The phase 2 schema and initial migration now exist under backend/prisma; feature APIs beyond phase 3 remain planned. Use PostgreSQL with Prisma, UUID primary keys, foreign keys, explicit timestamps, and indexes matching ownership/time queries. Dates cross the API as UTC instants; scheduling additionally records its intended timezone.

| Entity from idea | Relationships and key requirements |
| --- | --- |
| User | Unique normalized email, passwordHash, role, active status; one optional ExplorerProfile |
| ExplorerProfile | Unique userId; expedition, contact and restricted medical notes; owner of explorer records |
| Location | Explorer, latitude/longitude, accuracy/altitude, recordedAt, receivedAt, source |
| WeatherObservation | Explorer, weather units, observedAt, receivedAt, provider, source; preserve forecast issue/valid times separately |
| HealthRecord | Explorer, optional reported measures, explicit units/scales, recordedAt, source; never fill absent values with zero |
| ExplorerActivity | Explorer, type/value/unit, recordedAt, source |
| RiskAssessment | Explorer, nullable score/level for insufficient data, factors/recommendations, source DERIVED, input references, configVersion, confidence/freshness, calculatedAt |
| EnvironmentalEvent | Explorer, type/severity/description, optional coordinates, status/source, observation and creation times |
| Emergency | Explorer, type/severity/message, immutable available location/risk snapshot references, lifecycle status/timestamps, idempotency key |
| Task | Explorer, category/priority/status, due instant/timezone, supported recurrence, completion timestamp and occurrence identity |
| Equipment | Explorer, category/status, operational flag, battery if applicable, lastCheckedAt, source and update timestamp |
| Checklist | Explorer, departure date, trip duration/difficulty, readiness status; owns ChecklistItems |
| ChecklistItem | Checklist, optional equipment reference, required/checked/operational, quantity/unit, notes and verification time |
| Resource | Explorer, type, currentQuantity/capacity/unit, updatedAt; consumption history separate |
| Robot | Explorer, virtual name/status/battery/optional position, source, lastUpdatedAt; no hardware control |
| Notification | Recipient, title/message/type/severity, linked entity and created/read timestamps |
| AuditLog | Actor, action, entity reference, redacted metadata, timestamp; append-only through application policy |

## Necessary additions to the PDF entity list

These are explicit planning additions to support promised workflows, not claims they exist in the PDF schema.

- RefreshSession: hashed refresh token or identifier, user, token family, expiry/revocation and rotation links; enables replay handling and logout.
- ExplorerAssignment: operator/explorer pair, active/revoked metadata and assignment audit. Enforce uniqueness for an active pair.
- Destination / itinerary data: explorer-owned camp/helisurface/waypoints and trip route metadata. Do not invent route geometry as safe navigation.
- WeatherForecast or equivalent provider-result storage: forecast valid times, issue time and provenance; observations alone do not represent forecasts.
- ResourceConsumption: immutable usage amount/unit/time/source and resource relation; supports auditable transactional inventory changes.
- NotificationDelivery: durable attempt/status/next retry fields tied to notification and channel; supports recovery when emission fails after persistence.
- EmergencyTransition: actor, from/to status, timestamp, reason, linked emergency; supports an auditable lifecycle.
- Task occurrence identity/history: prevent repeated generation after retries/restarts; choose a small supported recurrence model before schema freeze.

## Integrity and migration plan

Use unique keys for session/idempotency/assignment/occurrence identity; indexes on explorerId + observation time, recipient + unread state, emergency status, and due-task lookups. Enforce valid coordinate ranges and nonnegative resource quantities/capacities with database constraints where suitable, plus DTO validation. Preserve optionality explicitly.

Use transactions for emergency+transition+notification/delivery creation, resource consumption+stock mutation, refresh rotation, and checklist readiness finalization. Recheck current equipment conditions on readiness evaluation; a client checkbox cannot overwrite damaged equipment status.

Decide deletion/retention behavior before creating relations. Do not cascade-delete sensitive audit/emergency history accidentally. Seeds are explicit development fixtures with clearly labeled simulated data and no production default credentials. Test migrations on a fresh isolated database; production uses reviewed migrations, never reset or force-push.
