# Explorer Assist user guide

Start at the [local app](http://localhost:5173). Register an explorer or sign in with a provisioned operator or admin account. Your role determines which workspace opens. Use the sidebar on desktop or Open navigation on a phone. Profile contains your account details. Notifications keeps the account's persisted alerts.

## Explorer

1. **Overview** shows dated position, weather, health, risk, tasks, readiness, stock, virtual robots and active incidents. Missing values stay visible as missing.
2. **Location** accepts a browser-reported fix after consent or manual coordinates. Open the map when needed and enter destinations in order. The list and map show reference points.
3. **Weather & hazards** refreshes the model using the last saved coordinates. It shows dated observations and forecast retrieval times, and keeps the last successful result when refresh fails. Record observed hazards with time, severity and description.
4. **Health & activity** records optional measures and check-ins. **Risk** explains the server assessment and which observations are missing or stale.
5. **Tasks** creates one-time, daily or weekly work. Due time is entered in local time and recurrence follows UTC. Complete an occurrence and use History for its recorded result.
6. **Departure** creates a dated checklist with duration and difficulty. Add equipment, record operational checks and battery, link required items, and verify connector compatibility. Choose Check readiness to read current blockers. The checked percentage and readiness are separate results.
7. **Supplies** records water, food and energy capacity and stock. Open Consumption to record use. **Virtual robots** records virtual status or runs an explicitly simulated update.
8. **Emergencies** confirms SOS and shows the persisted result. If delivery is uncertain, use Check status or Retry same alert. An active SOS can be cancelled with a reason before acknowledgment.
9. **Notifications** allows Mark read and optional browser alerts when supported. In-app history remains available independently.

## Command Center

Open your assigned explorer, then review dated location, activity, weather, health and risk. The history buttons show records within your assignment. Open View incidents, select an incident, acknowledge it, and resolve with a reason. A missing-report notice represents an elapsed reporting interval.

## Administration

Review active accounts under Users. Use Activate or Deactivate as needed. Under Assignments select an active operator and explorer, then Assign. Revoke assignment removes monitoring access. Review administrative actions under Audit history. Elevated accounts are provisioned locally by an authorized operator using the [setup instructions](../README.md).

See [verification](VERIFICATION.md) for observed workflows. See [demo rules](OPERATIONS_RULES.md) for exact thresholds.
