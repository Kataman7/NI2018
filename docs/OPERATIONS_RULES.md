# Operations rules

## Tasks

A schedule starts at the submitted offset-aware instant. Daily means every 24 hours UTC and weekly means every seven days UTC. There is no local time zone recurrence, so local clock time may shift at daylight-saving transitions. An occurrence is unique by task and scheduled instant. At its due time the scheduler records a notification for an incomplete occurrence and creates the next occurrence in the same transaction. A completed occurrence needs no reminder. Catch-up processes bounded batches. Completing the same occurrence again returns its recorded completion. Schedule edits replace open occurrences and preserve completed history. Cancelled series retain history and stop generating reminders.

## Departure

The departure-v1 demo requires communication and safety equipment. Demanding trips also require power equipment. Every required item needs a linked, matching, operational, manually verified equipment record, at least one unit, and a checked item. Equipment verification must remain within 24 hours at departure. Communication and power also require verified connector compatibility and a recorded battery of at least 50% for standard trips or 75% for demanding trips.

Water is 0.5 L/hour for standard trips and 0.75 L/hour for demanding trips, rounded upward to one decimal place. Food is one portion per six or four hours, rounded upward. Demanding trips also require 5 Wh/hour, rounded upward. These are demonstration inputs for the software. Unknown manual stock blocks readiness. The server recomputes from current stock, gear and trip parameters on reads and explicit evaluation. Item completion is displayed separately.

## Supplies and virtual robots

One stock record per explorer and supply type. Water uses L, food uses portions, and energy uses Wh. Consumption uses exact decimal subtraction, an explorer-scoped lock and a supply-scoped idempotency key. A new low reading or a crossing from above the threshold inserts one notification. The default threshold is 20% of capacity, configurable per supply. Refilling above it makes a later crossing eligible.

Virtual robots are software records with MANUAL or SIMULATED origin. Running a simulated update consumes five battery points from the recorded level, or from the simulator's explicitly virtual initial level of 100. The simulation reports IN_USE or OFFLINE and does not change the position.

## Missing reports

A manual activity report resets the baseline. A new explorer's profile creation supplies a grace period until their first report. After two hours without an expected report, the active explorer and assigned active operators receive a notice. If unresolved for one hour from opening, one internal escalation also reaches active admins. The scheduler persists the episode and evaluates recovery against a fresh report. The server ignores simulated activity for this policy. A warning describes time since a report and cannot establish physical inactivity or consciousness.
