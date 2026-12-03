BEGIN;
ALTER TABLE "ChecklistItem" ADD COLUMN "connectorVerified" BOOLEAN;
CREATE INDEX "TaskOccurrence_scheduledAt_reminderSentAt_idx" ON "TaskOccurrence"("scheduledAt","reminderSentAt");
COMMIT;
