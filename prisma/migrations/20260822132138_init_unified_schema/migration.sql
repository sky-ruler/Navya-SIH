/*
  Warnings:

  - You are about to drop the column `startedAt` on the `Batch` table. All the data in the column will be lost.
  - Added the required column `conditionScore` to the `AIPrediction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `harvestDate` to the `Batch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Device` table without a default value. This is not possible if the table is not empty.
  - Added the required column `passwordHash` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "QualityAssessment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "assessorId" TEXT NOT NULL,
    "conditionScore" REAL NOT NULL,
    "spoilageRisk" TEXT NOT NULL,
    "shelfLife" TEXT NOT NULL,
    "visualAssessment" TEXT,
    "environmentalData" TEXT,
    "aiAssessment" TEXT,
    "recommendation" TEXT,
    "imageUrl" TEXT,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QualityAssessment_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "QualityAssessment_assessorId_fkey" FOREIGN KEY ("assessorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MonitoringSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" DATETIME,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    CONSTRAINT "MonitoringSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "MonitoringSession_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "MonitoringSession_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AIPrediction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deteriorationStage" TEXT NOT NULL,
    "qualityGrade" TEXT,
    "riskLevel" TEXT NOT NULL,
    "conditionScore" REAL NOT NULL,
    "confidence" REAL NOT NULL,
    "shelfLifeDays" REAL,
    "dominantSignals" TEXT NOT NULL,
    "visualContribution" REAL NOT NULL,
    "sensorContribution" REAL NOT NULL,
    "trendContribution" REAL NOT NULL,
    "visionGateWeight" REAL,
    "explanation" TEXT NOT NULL,
    "recommendation" TEXT NOT NULL,
    "recommendationCode" TEXT NOT NULL,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    CONSTRAINT "AIPrediction_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_AIPrediction" ("batchId", "confidence", "deteriorationStage", "dominantSignals", "explanation", "id", "recommendation", "recommendationCode", "riskLevel", "sensorContribution", "timestamp", "trendContribution", "visualContribution") SELECT "batchId", "confidence", "deteriorationStage", "dominantSignals", "explanation", "id", "recommendation", "recommendationCode", "riskLevel", "sensorContribution", "timestamp", "trendContribution", "visualContribution" FROM "AIPrediction";
DROP TABLE "AIPrediction";
ALTER TABLE "new_AIPrediction" RENAME TO "AIPrediction";
CREATE TABLE "new_Batch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "cropType" TEXT NOT NULL,
    "variety" TEXT,
    "quantityKg" REAL NOT NULL,
    "harvestDate" DATETIME NOT NULL,
    "origin" TEXT,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "userId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "lastCloudSync" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Batch_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Batch_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Batch" ("batchId", "cropType", "deviceId", "id", "quantityKg", "status", "updatedAt", "userId", "variety") SELECT "batchId", "cropType", "deviceId", "id", "quantityKg", "status", "updatedAt", "userId", "variety" FROM "Batch";
DROP TABLE "Batch";
ALTER TABLE "new_Batch" RENAME TO "Batch";
CREATE UNIQUE INDEX "Batch_batchId_key" ON "Batch"("batchId");
CREATE TABLE "new_Device" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "firmwareVersion" TEXT,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "lastSeen" DATETIME,
    "batteryLevel" INTEGER,
    "userId" TEXT NOT NULL,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Device_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Device" ("batteryLevel", "createdAt", "deviceId", "firmwareVersion", "id", "isOnline", "lastSeen", "location", "name", "userId") SELECT "batteryLevel", "createdAt", "deviceId", "firmwareVersion", "id", "isOnline", "lastSeen", "location", "name", "userId" FROM "Device";
DROP TABLE "Device";
ALTER TABLE "new_Device" RENAME TO "Device";
CREATE UNIQUE INDEX "Device_deviceId_key" ON "Device"("deviceId");
CREATE TABLE "new_ImageAssessment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "imagePath" TEXT,
    "ripenessStage" TEXT NOT NULL,
    "defectScore" REAL NOT NULL,
    "visualQualityScore" REAL NOT NULL,
    "colorScore" REAL NOT NULL,
    "shrivelingScore" REAL NOT NULL,
    "bruisingScore" REAL NOT NULL,
    "greenRatio" REAL,
    "redRatio" REAL,
    "darkSpotRatio" REAL,
    "moldRatio" REAL,
    "textureRoughness" REAL,
    "notes" TEXT,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    CONSTRAINT "ImageAssessment_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_ImageAssessment" ("batchId", "bruisingScore", "colorScore", "defectScore", "id", "imagePath", "notes", "ripenessStage", "shrivelingScore", "timestamp", "visualQualityScore") SELECT "batchId", "bruisingScore", "colorScore", "defectScore", "id", "imagePath", "notes", "ripenessStage", "shrivelingScore", "timestamp", "visualQualityScore" FROM "ImageAssessment";
DROP TABLE "ImageAssessment";
ALTER TABLE "new_ImageAssessment" RENAME TO "ImageAssessment";
CREATE TABLE "new_SensorReading" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "temperature" REAL NOT NULL,
    "humidity" REAL NOT NULL,
    "eco2" REAL,
    "tvoc" REAL,
    "vocRaw" REAL,
    "vocBaseline" REAL,
    "vocChange" REAL,
    "weightKg" REAL,
    "isOfflineSync" BOOLEAN NOT NULL DEFAULT false,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SensorReading_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SensorReading_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_SensorReading" ("batchId", "deviceId", "humidity", "id", "isOfflineSync", "temperature", "timestamp", "vocBaseline", "vocChange", "vocRaw", "weightKg") SELECT "batchId", "deviceId", "humidity", "id", "isOfflineSync", "temperature", "timestamp", "vocBaseline", "vocChange", "vocRaw", "weightKg" FROM "SensorReading";
DROP TABLE "SensorReading";
ALTER TABLE "new_SensorReading" RENAME TO "SensorReading";
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'FARMER',
    "aadhaarHash" TEXT,
    "organization" TEXT,
    "location" TEXT,
    "biometricId" TEXT,
    "syncStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "lastCloudSync" DATETIME,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("createdAt", "email", "id", "name", "role") SELECT "createdAt", "email", "id", "name", "role" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
