ALTER TABLE "WeatherObservation" ADD COLUMN "latitude" DOUBLE PRECISION, ADD COLUMN "longitude" DOUBLE PRECISION;
CREATE TABLE "WeatherFetchState" (
  "explorerId" UUID PRIMARY KEY REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "attemptedAt" TIMESTAMP(3) NOT NULL,
  "status" TEXT NOT NULL,
  "nextAttemptAt" TIMESTAMP(3) NOT NULL
);
ALTER TABLE "WeatherObservation" ADD CONSTRAINT "weather_coordinates" CHECK (("latitude" IS NULL AND "longitude" IS NULL) OR ("latitude" BETWEEN -90 AND 90 AND "longitude" BETWEEN -180 AND 180));
ALTER TABLE "Destination" ADD CONSTRAINT "destination_order" CHECK ("order" >= 0);
ALTER TABLE "HealthRecord" ADD CONSTRAINT "health_ranges" CHECK (("heartRate" IS NULL OR "heartRate" BETWEEN 20 AND 300) AND ("bodyTemperature" IS NULL OR "bodyTemperature" BETWEEN 25 AND 45) AND ("fatigueLevel" IS NULL OR "fatigueLevel" BETWEEN 0 AND 10) AND ("hydrationLevel" IS NULL OR "hydrationLevel" BETWEEN 0 AND 10));
