BEGIN;
CREATE TABLE "InactivityEpisode" (
  "explorerId" UUID PRIMARY KEY REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "baselineAt" TIMESTAMP(3) NOT NULL,
  "openedAt" TIMESTAMP(3) NOT NULL,
  "escalatedAt" TIMESTAMP(3),
  "recoveredAt" TIMESTAMP(3)
);
COMMIT;
