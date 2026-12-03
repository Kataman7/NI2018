BEGIN;
ALTER TABLE "Emergency" ADD COLUMN "escalationAttempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "nextEscalationAt" TIMESTAMP(3);
ALTER TABLE "Emergency" ADD CONSTRAINT "emergency_escalation_bound" CHECK ("escalationAttempts" BETWEEN 0 AND 3);
CREATE INDEX "Emergency_status_nextEscalationAt_idx" ON "Emergency"("status","nextEscalationAt");
COMMIT;
