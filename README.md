# Explorer Assist

Explorer Assist is the NI2018 web cockpit for field observations and internal emergency coordination. The app includes accounts, field observations, explainable risk, SOS coordination, recurring tasks, departure readiness, supply tracking and virtual robots. See [project state](docs/PROJECT_STATE.md) for verification and [numbered phases](docs/phases/README.md) for the remaining plan.

## Local development

Use Node 26, pnpm 11.25.0, and Docker Compose. The backend and frontend each have their own package.json, pnpm-lock.yaml, and node_modules. Run the following commands from the repository root. Copy the root and backend .env.example files to .env in their respective directories. Set the same PostgreSQL password in both database settings, generate a private JWT secret, and retain the local frontend origin. Copy frontend/.env.example only to customize the local API addresses.

```sh
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
docker compose up -d --wait db
pnpm --dir backend db:generate
pnpm --dir backend db:migrate
pnpm --dir backend dev
```

Run `pnpm --dir frontend dev` in a second terminal. Open [Explorer Assist on port 5173](http://localhost:5173) or [Swagger on backend port 3000](http://localhost:3000/api/docs).

### Demo accounts

In `backend/.env`, set `ALLOW_DEMO_SEED=yes` and provide distinct emails and private passwords (12–128 characters) in `DEMO_EXPLORER_EMAIL` and `DEMO_EXPLORER_PASSWORD`, `DEMO_OPERATOR_EMAIL` and `DEMO_OPERATOR_PASSWORD`, and `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD`. Run:

```sh
pnpm --dir backend db:seed
```

The seed assigns the Command Center operator to the demo explorer. Rerunning with the same values retains the accounts and active assignment. Changing a seeded password updates it and revokes that account's sessions. Use unused email addresses for the first run. Accounts created outside this seed are protected from changes.

You can also register an explorer from the app. For separate privileged accounts, set `PROVISION_EMAIL`, `PROVISION_PASSWORD` and `PROVISION_ROLE` (ADMIN or COMMAND_CENTER) in the local terminal, then run `pnpm --dir backend provision`. Assign explorers from Administration. See [security](docs/SECURITY.md) and [API contracts](docs/API.md).

Run build, lint and typecheck in each folder, for example `pnpm --dir frontend build`. Use `pnpm --dir backend test` for the policy unit suite and `pnpm --dir backend test:integration` after building the backend for isolated database tests. To refresh the shared API types, run `pnpm --dir backend openapi` after building the backend, then `pnpm --dir frontend api:types`. SOS delivers alerts inside Explorer Assist, and weather and risk use the [demo policies](docs/PHASE_4_5_DECISIONS.md).

See [device telemetry and missions](docs/TELEMETRY.md) for HiveMQ, the Python simulator, mission routes, alerts, and water-break reminders.

See the [user guide](docs/USER_GUIDE.md), [verification record](docs/VERIFICATION.md) and [final handoff](docs/FINAL_REPORT.md).
