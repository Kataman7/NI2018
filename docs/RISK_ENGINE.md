# Risk engine

The risk engine is deterministic, explainable **demo decision support**, not a medical diagnostic tool. The backend implements the unvalidated demo-v1 rules below.

Inputs from the idea: temperature, humidity, wind, reported heart rate/body temperature, fatigue, hydration/activity, inactivity, and environmental hazards. Each input needs value/unit, observation time, provenance and validity. A browser interaction timestamp is not proof of physical activity or consciousness.

## Evaluation contract

1. Take an authorized snapshot of available inputs at a specified evaluation time.
2. Validate ranges and units; classify each input as valid, missing, stale or invalid. Keep original provenance.
3. Apply an explicitly versioned configuration containing factor definitions, weights, thresholds, freshness windows and a minimum input set.
4. Produce bounded factor contributions and explanations; combine using one documented normalization rule. Do not silently redistribute weights in a way that makes missing information appear safer.
5. If the configured minimum input set is absent, return an insufficient-data assessment with null score/level and identified missing inputs. Preserve any previous assessment with its age, without representing it as current.
6. If sufficient inputs exist, produce a 0-100 score and category, contributing factors, input coverage/freshness, cautious recommendations and calculatedAt. Store input references and configVersion for reproducibility.

Category bands copied from the idea: LOW 0-24, MODERATE 25-49, HIGH 50-74, CRITICAL 75-100. Decide rounding before category mapping. These are configurable application bands, not medical standards. Individual factor severity uses one documented vocabulary; do not mix the PDF's RiskLevel and Severity enums accidentally.

The combined score requires complete current model weather (1 hour), reported fatigue and hydration (2 hours), and an activity report (24 hours). Weather contributes 35%, self-report 35%, time since report 20%, and active hazards 10%. Each component is clamped to 0–100. Weather uses the maximum of (C−30)/15, (km/h−20)/60 and (30−humidity percent)/30, multiplied by 100. Self-report takes maximum of fatigue/10 and 1−hydration/10, multiplied by 100. Time since report uses (minutes−30)/150, multiplied by 100. Hazards aged at most 24 hours map INFO/WARNING/DANGER/CRITICAL to 0/25/65/100, using the maximum or zero if absent. Round the weighted total to an integer before category selection. Heart rate and body temperature are recorded but do not drive this demo score. Weather from a changed location fails the completeness gate. New valid environmental/health/activity observations trigger reevaluation; a backend schedule also handles stale inputs/inactivity without fresh writes. Do not overwrite historical assessments.

## Acceptance cases

Same inputs + same configuration + same evaluation time yield identical scores and explanations. Verify 0/24/25/49/50/74/75/100 boundaries, clamping/rounding, stale and missing values, no valid inputs, invalid units, future timestamps, simultaneous update consistency and config changes. Recommendations explain the contributing application rule without diagnosing conditions. Client screens render the stored backend result and data-quality warning rather than deriving a separate score.
