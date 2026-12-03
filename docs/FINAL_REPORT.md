# Explorer Assist handoff

Explorer Assist implements the NI2018 field cockpit as a web application. Explorers can record environmental and personal observations, prepare a trip, track supplies and submit an internal SOS. Assigned operators can review observations, acknowledge and resolve SOS. Administrators manage users and assignments and review the audit log.

```mermaid
flowchart LR
    Web["React and shadcn browser app"] -->|HTTPS and authenticated Socket.IO| Host["Host NestJS API and workers"]
    Host -->|Prisma| DB["Private Compose PostgreSQL"]
    Host -->|User-triggered weather refresh| Weather["Open-Meteo"]
    Web -->|Opt-in map loading| Tiles["OpenStreetMap tiles"]
```

The API owns access, scheduling, readiness, risk and incident state. PostgreSQL stores authoritative state and notification delivery records. Browser caches refetch after reconnect and clear on session or assignment changes. The backend retains the last successful weather results when the provider fails.

The project uses demo readiness and risk thresholds. Activity reports cover part of the challenge's vigilance requirement. Virtual robots record or simulate software state. SOS and inactivity escalation reach people inside Explorer Assist. Browser alerts are supplementary and depend on browser support and permission.

See the [37-item source crosswalk](phases/README.md#source-task-crosswalk), [verification record](VERIFICATION.md), [user guide](USER_GUIDE.md), [OpenAPI](openapi.json) and [deployment and recovery](DEPLOYMENT.md). The local HTTPS proxy, isolated restore and browser workflows were verified. Hosted CI, public staging, production deployment and production rollback have no run evidence.
