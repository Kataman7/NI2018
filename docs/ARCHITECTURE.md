# Planned architecture

## Shape and deployment boundary

Use one repository with frontend/ and backend/. The backend is one modular NestJS application; PostgreSQL is the only initially required infrastructure service. No microservices, Redis, message broker, or separate simulation service by default.

```text
Browser -> React/Vite running on host
              | REST /api/v1 and authenticated Socket.IO
              v
         NestJS running on host -> Prisma -> PostgreSQL in Docker Compose
              |
              +-> Weather provider over HTTPS
```

Future source tree: frontend/src/{app,components,features,services}; backend/src/{common,config,prisma,auth,users,explorers,dashboard,locations,weather,environmental,health,risk-engine,emergencies,notifications,tasks,equipment,resources,robots,monitoring,audit}; backend/prisma/migrations; infrastructure/ for required support configuration; docs/ for contracts and state. Create modules when needed, not empty speculative scaffolding.

## Stack intent

The idea proposes Node.js 26 LTS, NestJS 12, TypeScript 5, PostgreSQL 18, Prisma 7; React 19, Vite 7, Tailwind 4, Router 7, TanStack Query 5, Zustand 5, Axios 1, React Hook Form 7, Zod 4, Recharts 2, Socket.IO 4, Leaflet 1.9/React-Leaflet 5. These are **source-proposed baselines, unverified here**. Do not repeat them as verified compatibility or release status.

At Step 0, consult official documentation, check runtime/peer dependencies and platform support, and document compatible exact versions. Use pnpm with a pinned packageManager version, one root pnpm workspace and shared pnpm-lock.yaml for frontend/backend. Do not create package-lock.json or yarn.lock. This overrides the idea PDF's npm recommendation. Keep the intended stack where supported; document a necessary correction before installing. Add libraries only when a feature uses them. Jest/Supertest are planned for meaningful backend behavior; Vitest/Testing Library for critical frontend behavior; browser testing for complete flows. Avoid unnecessary unit tests and duplicate coverage.

## Ownership of logic

- Backend owns authentication, data scope, assignment checks, input validation, risk computation, readiness, schedules, notification persistence, and emergency transitions.
- Frontend owns accessible interaction, rendering, forms, local preferences, and connectivity feedback. TanStack Query owns server data; Zustand is only for client/UI/session state, never a second server-data cache.
- DTOs/OpenAPI define public contracts. Prisma records remain internal. Feature-based frontend modules consume one centralized API client.
- Location/weather/health updates trigger risk evaluation through internal backend boundaries. Monitoring consumes persisted activity and reports freshness. No circular module dependencies.
- Establish auth-aware event delivery and notification persistence foundations before location, environmental, health, or SOS modules need them. This repairs hidden dependencies in the PDF task ordering.
- Build a minimal dashboard aggregation endpoint before F4; B14 is later integration/hardening, not the first time a dashboard contract exists.

## Real-time and reliability

Persist changes before emitting events. Use authorized user/explorer rooms chosen by the server. Recheck session and assignment permissions; evict/revalidate access after revocation. Event delivery supplements HTTP queries, not the durable record.

On reconnect, refetch current authorized snapshots; initial scope does not promise replay of every event. Use persisted notification/delivery records with bounded retry for critical notifications. A small PostgreSQL-backed delivery worker inside the backend is sufficient initially; run only one scheduling owner or use database locking to avoid duplicate schedules. Introduce a separate queue service only if observed requirements justify it, then use Compose.

External failure shows last successful data, source, age, and error state. Never silently substitute simulation. Demo datasets and simulated robots are explicitly opt-in and labeled.

## Recorded decisions

| ID | Decision | Reason |
| --- | --- | --- |
| A01 | Modular monolith, REST + Socket.IO | Fits the proposal without distributed-system overhead |
| A02 | Apps on host, supporting services in Compose | Explicit user constraint |
| A03 | Contract-first feature slices | Prevents independently invented client/server behavior |
| A04 | Software-only provenance throughout | Honest interpretation of the idea and challenge |
| A05 | Design concepts before UI coding | Build Web Apps workflow, deferred until coding/design authorization |
| A06 | Version validation before package installation | PDF compatibility claims are not sufficient evidence |
