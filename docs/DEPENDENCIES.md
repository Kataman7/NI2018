# Verified foundation dependencies

Verified 2026-12-03 using official documentation and package-publisher registry engine/peer metadata before installation. Exact resolved application versions are in manifests and each package's pnpm-lock.yaml; generated shadcn dependencies are pinned after CLI installation.

| Choice | Compatibility evidence |
| --- | --- |
| Node 26.14.0 installed; pnpm 11.25.0 bundled | Runtime observed locally. pnpm is pinned in packageManager; system corepack shim is broken, so use the bundled pnpm executable until repaired externally. [Node releases](https://nodejs.org/en/about/previous-releases) |
| Nest core/common/platform/websockets 12.6.3, Swagger 12.1.3, JWT 12.0.5 | Nest 12 requires modern Node require(esm) support; current runtime satisfies it. Swagger peers accept Nest 12 and TS 5.5/6. [Nest versions](https://docs.nestjs.com/faq/versions), [OpenAPI](https://docs.nestjs.com/openapi/introduction) |
| Prisma/client/adapter-pg 7.10.1 | Matching stable versions; Node >=24 accepted; TS >=5.4. Prisma latest CLI tag currently resolves to an 8 release candidate, deliberately excluded. Custom generated CJS client plus pg adapter. [Prisma 7 guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) |
| TypeScript 5.9.3 | Satisfies Prisma and Swagger; newer TS 7 is outside Swagger/linter peer ranges. Strict mode and explicit decorator metadata for Nest. |
| React/DOM 19.3.1; Vite 7.3.5; plugin-react 5.1.4 | React DOM peers match; plugin accepts Vite 7, both accept installed Node. Retains proposal's Vite major. [Vite guide](https://vite.dev/guide/) |
| Tailwind/vite plugin 4.3.5; shadcn CLI 4.24.0 | Tailwind plugin accepts Vite 7; shadcn supports Vite/Tailwind 4 and React 19. [shadcn Vite](https://ui.shadcn.com/docs/installation/vite) |
| PostgreSQL 18.7-bookworm | Explicit version in official image tags; 18+ volume mounted at /var/lib/postgresql, versioned PGDATA. [Official image](https://hub.docker.com/_/postgres) |

Other direct dependencies use exact observed compatible versions; unnecessary later mapping/chart/provider dependencies are deferred. pnpm install peer diagnostics and builds are additional compatibility evidence, not substitutes for these source checks.
