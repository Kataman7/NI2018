BEGIN;
CREATE UNIQUE INDEX "Destination_id_explorerId_key" ON "Destination"("id","explorerId");
CREATE TABLE "Mission" (
  "id" UUID PRIMARY KEY,
  "explorerId" UUID NOT NULL REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "destinationId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "Mission_destinationId_explorerId_fkey" FOREIGN KEY ("destinationId","explorerId")
    REFERENCES "Destination"("id","explorerId") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Mission_id_explorerId_key" ON "Mission"("id","explorerId");
CREATE UNIQUE INDEX "Mission_one_active_per_explorer" ON "Mission"("explorerId") WHERE "endedAt" IS NULL;
CREATE INDEX "Mission_explorerId_startedAt_idx" ON "Mission"("explorerId","startedAt");
CREATE INDEX "Mission_destinationId_explorerId_idx" ON "Mission"("destinationId","explorerId");
ALTER TABLE "Task" ADD COLUMN "missionId" UUID;
ALTER TABLE "Task" ADD CONSTRAINT "Task_missionId_explorerId_fkey" FOREIGN KEY ("missionId","explorerId")
  REFERENCES "Mission"("id","explorerId") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Task_missionId_createdAt_idx" ON "Task"("missionId","createdAt");
COMMIT;
