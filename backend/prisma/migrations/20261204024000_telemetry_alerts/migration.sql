CREATE TABLE "DeviceAlertEpisode" (
  "deviceId" TEXT NOT NULL,
  "signal" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "severity" "Severity" NOT NULL,
  "openedAt" TIMESTAMP(3) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "closedAt" TIMESTAMP(3),
  CONSTRAINT "DeviceAlertEpisode_pkey" PRIMARY KEY ("deviceId", "signal"),
  CONSTRAINT "DeviceAlertEpisode_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "TelemetryDevice"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "DeviceAlertEpisode_deviceId_closedAt_idx" ON "DeviceAlertEpisode"("deviceId", "closedAt");

CREATE TABLE "MissionHydration" (
  "missionId" UUID NOT NULL,
  "deviceId" TEXT,
  "lastCounter" INTEGER,
  "lastObservedAt" TIMESTAMP(3),
  "lastMovementAt" TIMESTAMP(3),
  "stepsSinceDrink" INTEGER NOT NULL DEFAULT 0,
  "lastDrankAt" TIMESTAMP(3),
  "remindedAt" TIMESTAMP(3),
  "pendingNotificationId" UUID,
  CONSTRAINT "MissionHydration_pkey" PRIMARY KEY ("missionId"),
  CONSTRAINT "MissionHydration_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "MissionHydration_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "TelemetryDevice"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
