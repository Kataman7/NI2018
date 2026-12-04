# Device telemetry and missions

## Start a local simulation

1. Run the [local setup](../README.md#local-development) and seed the three demo roles if needed.
2. Run `python scripts/setup_hivemq.py`, then `docker compose --profile iot up -d hivemq`.
3. Add the three settings in `.hivemq/backend.env` to your private `backend/.env` and restart the backend. The local broker listens on loopback port 1883. A remote broker uses `mqtts://` and per-device ACLs. Do not expose the local plaintext listener through the public tunnels.
4. Sign in as Admin and register `demo-rig` in Equipment. Select the demo explorer, SIMULATED, and all five reading types. Add a destination from the explorer's Location page, then start a mission in Overview.
5. Create a Python virtual environment and install `simulator/requirements.txt`. Run:

```sh
python simulator/publish.py --env-file .hivemq/device-demo-rig.env --count 8 --interval 5 --scenario heat
```

Each point sends GPS, pulse and body temperature, weather, cumulative steps, and equipment status. Use `--help` for coordinates, sample rate and other scenarios. Select **Load map** to see the destination and the recorded track. The first point anchors the track. The map keeps the latest 250 points for the selected mission, and the database retains every accepted sample. Robot-linked GPS appears in Equipment instead of contributing to the explorer route.

## Device contract

Publish MQTT v5 QoS 1 JSON to `explorer/v1/devices/<deviceId>/telemetry` and subscribe to `explorer/v1/devices/<deviceId>/receipt`. The version-1 envelope has `eventId` (UUID), `deviceId`, `kind`, `observedAt` (ISO 8601 with offset), and `data`. Payload definitions are in [contract.ts](../backend/src/telemetry/contract.ts). Use the same event ID and content on retry. The application receipt follows the database commit. Broker acknowledgment alone only confirms MQTT delivery. Device users can access their own topic pair.

The authenticated API scopes Equipment to the explorer or assigned Command Center operator, with Admin registration and enable/disable. An Admin can associate a registered device with inventory equipment or a virtual robot. Source provenance comes from the server registry.

## Alerts and hydration

The telemetry worker checks once a minute. It opens one episode per signal and device and sends a new in-app notification on escalation. Fresh recovery closes the episode. The owner sees warnings and the assigned operators also receive danger and critical alerts. Connectivity goes stale after two minutes and offline after five minutes. Heat needs two elevated readings at least 30 seconds apart within the fresh window. Heart rate and body temperature thresholds apply only to simulated values. The [policy source](../backend/src/telemetry/policy.ts) defines the threshold bands and treats missing or stale sensor inputs as unknown.

Water breaks use positive changes from a single active mission step counter. A prompt can open at 1,000 observed steps or 45 minutes with recent movement. Reminders have a 20-minute cooldown and at most one pending alert. **Drank water** records a timestamp and clears progress without guessing an amount. Steps received after shutdown, resets, duplicates, and earlier samples remain in history when accepted but do not count as new movement.

## Verification

`pnpm --dir backend test` runs the database-free Vitest suite used by Toyota. `pnpm --dir backend test:integration` runs isolated PostgreSQL integration tests after the backend build. The Verify workflow also runs the Python simulator against a real authenticated broker and imports integration LCOV for same-repository SonarCloud pull requests. On `main`, Toyota's generated workflow runs its own quality analysis. Use the [official registration issue](https://github.com/Haingue/nuitdelinfo2026/issues/129) to verify the signed caller and [SonarCloud](https://sonarcloud.io/project/overview?id=youssef-ayari_NI2018) to view analysis.
