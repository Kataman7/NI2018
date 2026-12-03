BEGIN;
ALTER TABLE "Resource" ADD COLUMN "lowStockPercent" INTEGER NOT NULL DEFAULT 20;
ALTER TABLE "Resource" ADD CONSTRAINT "low_stock_percent_range" CHECK ("lowStockPercent" BETWEEN 0 AND 100);
CREATE UNIQUE INDEX "Resource_explorerId_type_key" ON "Resource"("explorerId","type");
CREATE INDEX "ResourceConsumption_resourceId_recordedAt_idx" ON "ResourceConsumption"("resourceId","recordedAt");
COMMIT;
