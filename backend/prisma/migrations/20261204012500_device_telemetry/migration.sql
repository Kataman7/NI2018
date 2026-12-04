BEGIN;
CREATE TYPE "TelemetryKind" AS ENUM ('POSITION', 'HEALTH', 'WEATHER', 'STEPS', 'STATUS');
CREATE TABLE "TelemetryDevice" (
  "id" TEXT PRIMARY KEY CHECK ("id" ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  "explorerId" UUID NOT NULL REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "name" TEXT NOT NULL,
  "source" "DataSource" NOT NULL CHECK ("source" IN ('EXTERNAL', 'SIMULATED')),
  "capabilities" "TelemetryKind"[] NOT NULL CHECK (cardinality("capabilities") BETWEEN 1 AND 5),
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "equipmentId" UUID REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "robotId" UUID REFERENCES "Robot"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "lastSeenAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "TelemetryDevice_explorerId_id_idx" ON "TelemetryDevice"("explorerId", "id");
CREATE TABLE "TelemetryEvent" (
  "id" UUID PRIMARY KEY,
  "eventId" UUID NOT NULL,
  "deviceId" TEXT NOT NULL REFERENCES "TelemetryDevice"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "kind" "TelemetryKind" NOT NULL,
  "payload" JSONB NOT NULL,
  "digest" TEXT NOT NULL,
  "source" "DataSource" NOT NULL CHECK ("source" IN ('EXTERNAL', 'SIMULATED')),
  "observedAt" TIMESTAMP(3) NOT NULL,
  "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "TelemetryEvent_deviceId_eventId_key" ON "TelemetryEvent"("deviceId", "eventId");
CREATE INDEX "TelemetryEvent_deviceId_kind_observedAt_eventId_idx" ON "TelemetryEvent"("deviceId", "kind", "observedAt", "eventId");
COMMIT;
