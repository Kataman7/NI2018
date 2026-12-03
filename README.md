# Explorer Assist

Explorer Assist is the NI2018 web cockpit for field observations and internal emergency coordination. The app includes accounts, field observations, explainable risk, SOS coordination, recurring tasks, departure readiness, supply tracking and virtual robots. See [project state](docs/PROJECT_STATE.md) for verification and [numbered phases](docs/phases/README.md) for the remaining plan.

## Local development

Use Node 26, pnpm as pinned in package.json, and Docker Compose. Copy the root and backend .env.example files to .env in their respective directories. Set the same PostgreSQL password in both database settings, generate a private JWT secret, and retain the local frontend origin. Copy frontend/.env.example only to customize the local API addresses.

```sh
pnpm install --frozen-lockfile
docker compose up -d db
pnpm db:generate
pnpm db:migrate
pnpm dev:backend
```

Run `pnpm dev:frontend` in a second terminal. Open [Explorer Assist](http://localhost:5173) or [Swagger](http://localhost:3000/api/docs). Register as an explorer. For a privileged test account, set PROVISION_EMAIL, PROVISION_PASSWORD (12 or more characters) and PROVISION_ROLE (ADMIN or COMMAND_CENTER) in the local terminal, then run `pnpm --filter @explorer/backend provision`. Assign the explorer from Administration. See [security](docs/SECURITY.md) and [API contracts](docs/API.md).

For local checks, run `pnpm build`, `pnpm lint`, `pnpm typecheck` and `pnpm test`. Integration tests create and remove only their own isolated databases. SOS delivers alerts inside Explorer Assist, and weather and risk use the [demo policies](docs/PHASE_4_5_DECISIONS.md).

See the [user guide](docs/USER_GUIDE.md), [verification record](docs/VERIFICATION.md) and [final handoff](docs/FINAL_REPORT.md).
