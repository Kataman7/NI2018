-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('EXPLORER', 'COMMAND_CENTER', 'ADMIN');

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('MANUAL', 'EXTERNAL', 'SIMULATED', 'DERIVED');

-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MODERATE', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('INFO', 'WARNING', 'DANGER', 'CRITICAL');

-- CreateEnum
CREATE TYPE "EmergencyStatus" AS ENUM ('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EmergencyType" AS ENUM ('SOS', 'HEALTH', 'ENVIRONMENTAL', 'INACTIVITY', 'MANUAL');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TaskCategory" AS ENUM ('MEDICAL', 'TECHNICAL', 'MAINTENANCE', 'SAFETY', 'GENERAL');

-- CreateEnum
CREATE TYPE "EquipmentStatus" AS ENUM ('OPERATIONAL', 'WARNING', 'DAMAGED', 'MISSING', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "EnvironmentalEventType" AS ENUM ('EXTREME_HEAT', 'STORM', 'HIGH_WIND', 'LOW_HUMIDITY', 'WILDLIFE', 'SNAKE', 'OTHER');

-- CreateEnum
CREATE TYPE "Recurrence" AS ENUM ('NONE', 'DAILY', 'WEEKLY');

-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('PENDING', 'EMITTED', 'EXHAUSTED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'EXPLORER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExplorerProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "expeditionName" TEXT,
    "emergencyContact" TEXT,
    "medicalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExplorerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshSession" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "familyId" UUID NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "replacedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExplorerAssignment" (
    "id" UUID NOT NULL,
    "operatorId" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "ExplorerAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION,
    "altitude" DOUBLE PRECISION,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" "DataSource" NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeatherObservation" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "temperature" DOUBLE PRECISION,
    "humidity" DOUBLE PRECISION,
    "windSpeed" DOUBLE PRECISION,
    "windDirection" DOUBLE PRECISION,
    "precipitation" DOUBLE PRECISION,
    "units" JSONB NOT NULL,
    "provider" TEXT NOT NULL,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" "DataSource" NOT NULL,

    CONSTRAINT "WeatherObservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeatherForecast" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL,
    "validAt" TIMESTAMP(3) NOT NULL,
    "values" JSONB NOT NULL,
    "units" JSONB NOT NULL,
    "source" "DataSource" NOT NULL DEFAULT 'EXTERNAL',

    CONSTRAINT "WeatherForecast_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthRecord" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "heartRate" DOUBLE PRECISION,
    "bodyTemperature" DOUBLE PRECISION,
    "fatigueLevel" DOUBLE PRECISION,
    "hydrationLevel" DOUBLE PRECISION,
    "activityLevel" DOUBLE PRECISION,
    "units" JSONB NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" "DataSource" NOT NULL,

    CONSTRAINT "HealthRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExplorerActivity" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "activityType" TEXT NOT NULL,
    "activityValue" DOUBLE PRECISION,
    "unit" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" "DataSource" NOT NULL,

    CONSTRAINT "ExplorerActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiskAssessment" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "overallScore" DOUBLE PRECISION,
    "riskLevel" "RiskLevel",
    "factors" JSONB NOT NULL,
    "recommendations" JSONB NOT NULL,
    "inputReferences" JSONB NOT NULL,
    "dataQuality" JSONB NOT NULL,
    "configVersion" TEXT NOT NULL,
    "source" "DataSource" NOT NULL DEFAULT 'DERIVED',
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RiskAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnvironmentalEvent" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "type" "EnvironmentalEventType" NOT NULL,
    "severity" "Severity" NOT NULL,
    "description" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "source" "DataSource" NOT NULL,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnvironmentalEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Emergency" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "type" "EmergencyType" NOT NULL,
    "severity" "Severity" NOT NULL,
    "message" TEXT,
    "context" JSONB NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "status" "EmergencyStatus" NOT NULL DEFAULT 'ACTIVE',
    "triggeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledgedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),

    CONSTRAINT "Emergency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmergencyTransition" (
    "id" UUID NOT NULL,
    "emergencyId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "fromStatus" "EmergencyStatus",
    "toStatus" "EmergencyStatus" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmergencyTransition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Task" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "TaskCategory" NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "dueAt" TIMESTAMP(3),
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "recurrence" "Recurrence" NOT NULL DEFAULT 'NONE',
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaskOccurrence" (
    "id" UUID NOT NULL,
    "taskId" UUID NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "reminderSentAt" TIMESTAMP(3),

    CONSTRAINT "TaskOccurrence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipment" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" "EquipmentStatus" NOT NULL DEFAULT 'UNKNOWN',
    "batteryLevel" DOUBLE PRECISION,
    "operational" BOOLEAN,
    "lastCheckedAt" TIMESTAMP(3),
    "source" "DataSource" NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Checklist" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "departureAt" TIMESTAMP(3),
    "durationHours" DOUBLE PRECISION,
    "difficulty" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NOT_EVALUATED',
    "readiness" JSONB,
    "evaluatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Checklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChecklistItem" (
    "id" UUID NOT NULL,
    "checklistId" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "equipmentId" UUID,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "checked" BOOLEAN NOT NULL DEFAULT false,
    "operational" BOOLEAN,
    "quantity" DOUBLE PRECISION,
    "unit" TEXT,
    "notes" TEXT,
    "verifiedAt" TIMESTAMP(3),

    CONSTRAINT "ChecklistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Resource" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "currentQuantity" DECIMAL(14,4) NOT NULL,
    "capacity" DECIMAL(14,4) NOT NULL,
    "unit" TEXT NOT NULL,
    "source" "DataSource" NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResourceConsumption" (
    "id" UUID NOT NULL,
    "resourceId" UUID NOT NULL,
    "amount" DECIMAL(14,4) NOT NULL,
    "unit" TEXT NOT NULL,
    "source" "DataSource" NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "idempotencyKey" TEXT NOT NULL,

    CONSTRAINT "ResourceConsumption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Robot" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "batteryLevel" DOUBLE PRECISION,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "source" "DataSource" NOT NULL,
    "lastUpdatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Robot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Destination" (
    "id" UUID NOT NULL,
    "explorerId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "source" "DataSource" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "severity" "Severity" NOT NULL,
    "entityId" UUID,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationDelivery" (
    "id" UUID NOT NULL,
    "notificationId" UUID NOT NULL,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "emittedAt" TIMESTAMP(3),

    CONSTRAINT "NotificationDelivery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" UUID,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "ExplorerProfile_userId_key" ON "ExplorerProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshSession_tokenHash_key" ON "RefreshSession"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshSession_replacedById_key" ON "RefreshSession"("replacedById");

-- CreateIndex
CREATE INDEX "RefreshSession_userId_revokedAt_idx" ON "RefreshSession"("userId", "revokedAt");

-- CreateIndex
CREATE INDEX "RefreshSession_familyId_idx" ON "RefreshSession"("familyId");

-- CreateIndex
CREATE INDEX "ExplorerAssignment_operatorId_revokedAt_idx" ON "ExplorerAssignment"("operatorId", "revokedAt");

-- CreateIndex
CREATE INDEX "ExplorerAssignment_explorerId_revokedAt_idx" ON "ExplorerAssignment"("explorerId", "revokedAt");

-- CreateIndex
CREATE INDEX "Location_explorerId_recordedAt_idx" ON "Location"("explorerId", "recordedAt");

-- CreateIndex
CREATE INDEX "WeatherObservation_explorerId_observedAt_idx" ON "WeatherObservation"("explorerId", "observedAt");

-- CreateIndex
CREATE INDEX "WeatherForecast_explorerId_validAt_idx" ON "WeatherForecast"("explorerId", "validAt");

-- CreateIndex
CREATE INDEX "HealthRecord_explorerId_recordedAt_idx" ON "HealthRecord"("explorerId", "recordedAt");

-- CreateIndex
CREATE INDEX "ExplorerActivity_explorerId_recordedAt_idx" ON "ExplorerActivity"("explorerId", "recordedAt");

-- CreateIndex
CREATE INDEX "RiskAssessment_explorerId_calculatedAt_idx" ON "RiskAssessment"("explorerId", "calculatedAt");

-- CreateIndex
CREATE INDEX "EnvironmentalEvent_explorerId_createdAt_idx" ON "EnvironmentalEvent"("explorerId", "createdAt");

-- CreateIndex
CREATE INDEX "Emergency_status_triggeredAt_idx" ON "Emergency"("status", "triggeredAt");

-- CreateIndex
CREATE UNIQUE INDEX "Emergency_explorerId_idempotencyKey_key" ON "Emergency"("explorerId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "EmergencyTransition_emergencyId_createdAt_idx" ON "EmergencyTransition"("emergencyId", "createdAt");

-- CreateIndex
CREATE INDEX "Task_explorerId_dueAt_idx" ON "Task"("explorerId", "dueAt");

-- CreateIndex
CREATE UNIQUE INDEX "TaskOccurrence_taskId_scheduledAt_key" ON "TaskOccurrence"("taskId", "scheduledAt");

-- CreateIndex
CREATE INDEX "Equipment_explorerId_idx" ON "Equipment"("explorerId");

-- CreateIndex
CREATE UNIQUE INDEX "Equipment_id_explorerId_key" ON "Equipment"("id", "explorerId");

-- CreateIndex
CREATE INDEX "Checklist_explorerId_idx" ON "Checklist"("explorerId");

-- CreateIndex
CREATE UNIQUE INDEX "Checklist_id_explorerId_key" ON "Checklist"("id", "explorerId");

-- CreateIndex
CREATE INDEX "ChecklistItem_checklistId_idx" ON "ChecklistItem"("checklistId");

-- CreateIndex
CREATE INDEX "Resource_explorerId_idx" ON "Resource"("explorerId");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceConsumption_resourceId_idempotencyKey_key" ON "ResourceConsumption"("resourceId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "Robot_explorerId_idx" ON "Robot"("explorerId");

-- CreateIndex
CREATE INDEX "Destination_explorerId_order_idx" ON "Destination"("explorerId", "order");

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_id_idx" ON "Notification"("userId", "createdAt", "id");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationDelivery_notificationId_key" ON "NotificationDelivery"("notificationId");

-- CreateIndex
CREATE INDEX "NotificationDelivery_status_nextAttemptAt_idx" ON "NotificationDelivery"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_id_idx" ON "AuditLog"("createdAt", "id");

-- AddForeignKey
ALTER TABLE "ExplorerProfile" ADD CONSTRAINT "ExplorerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshSession" ADD CONSTRAINT "RefreshSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshSession" ADD CONSTRAINT "RefreshSession_replacedById_fkey" FOREIGN KEY ("replacedById") REFERENCES "RefreshSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExplorerAssignment" ADD CONSTRAINT "ExplorerAssignment_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExplorerAssignment" ADD CONSTRAINT "ExplorerAssignment_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeatherObservation" ADD CONSTRAINT "WeatherObservation_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeatherForecast" ADD CONSTRAINT "WeatherForecast_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthRecord" ADD CONSTRAINT "HealthRecord_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExplorerActivity" ADD CONSTRAINT "ExplorerActivity_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RiskAssessment" ADD CONSTRAINT "RiskAssessment_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnvironmentalEvent" ADD CONSTRAINT "EnvironmentalEvent_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Emergency" ADD CONSTRAINT "Emergency_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmergencyTransition" ADD CONSTRAINT "EmergencyTransition_emergencyId_fkey" FOREIGN KEY ("emergencyId") REFERENCES "Emergency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmergencyTransition" ADD CONSTRAINT "EmergencyTransition_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaskOccurrence" ADD CONSTRAINT "TaskOccurrence_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Checklist" ADD CONSTRAINT "Checklist_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChecklistItem" ADD CONSTRAINT "ChecklistItem_checklistId_explorerId_fkey" FOREIGN KEY ("checklistId", "explorerId") REFERENCES "Checklist"("id", "explorerId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChecklistItem" ADD CONSTRAINT "ChecklistItem_equipmentId_explorerId_fkey" FOREIGN KEY ("equipmentId", "explorerId") REFERENCES "Equipment"("id", "explorerId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceConsumption" ADD CONSTRAINT "ResourceConsumption_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Robot" ADD CONSTRAINT "Robot_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Destination" ADD CONSTRAINT "Destination_explorerId_fkey" FOREIGN KEY ("explorerId") REFERENCES "ExplorerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "NotificationDelivery_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Domain integrity beyond Prisma field types.
CREATE UNIQUE INDEX "assignment_active_unique" ON "ExplorerAssignment" ("operatorId", "explorerId") WHERE "revokedAt" IS NULL;
ALTER TABLE "Location" ADD CONSTRAINT "location_bounds" CHECK (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180 AND (accuracy IS NULL OR accuracy >= 0));
ALTER TABLE "Destination" ADD CONSTRAINT "destination_bounds" CHECK (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180);
ALTER TABLE "Resource" ADD CONSTRAINT "resource_bounds" CHECK ("currentQuantity" >= 0 AND capacity >= 0 AND "currentQuantity" <= capacity);
ALTER TABLE "ResourceConsumption" ADD CONSTRAINT "consumption_positive" CHECK (amount > 0);
ALTER TABLE "RiskAssessment" ADD CONSTRAINT "risk_bounds" CHECK (("overallScore" IS NULL AND "riskLevel" IS NULL) OR ("overallScore" BETWEEN 0 AND 100 AND "riskLevel" IS NOT NULL));
ALTER TABLE "Equipment" ADD CONSTRAINT "equipment_battery" CHECK ("batteryLevel" IS NULL OR "batteryLevel" BETWEEN 0 AND 100);
ALTER TABLE "Robot" ADD CONSTRAINT "robot_bounds" CHECK (("batteryLevel" IS NULL OR "batteryLevel" BETWEEN 0 AND 100) AND (latitude IS NULL OR latitude BETWEEN -90 AND 90) AND (longitude IS NULL OR longitude BETWEEN -180 AND 180) AND source IN ('MANUAL', 'SIMULATED'));
ALTER TABLE "Checklist" ADD CONSTRAINT "trip_duration" CHECK ("durationHours" IS NULL OR "durationHours" > 0);
ALTER TABLE "ChecklistItem" ADD CONSTRAINT "item_quantity" CHECK (quantity IS NULL OR quantity >= 0);
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "attempts_nonnegative" CHECK (attempts >= 0);
