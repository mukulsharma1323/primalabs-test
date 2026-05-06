-- CreateTable
CREATE TABLE "Deployment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "model" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "apiKey" TEXT,
    "endpointUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "terminatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "UsageEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "apiKey" TEXT NOT NULL,
    "deploymentId" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UsageEvent_deploymentId_fkey" FOREIGN KEY ("deploymentId") REFERENCES "Deployment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Deployment_apiKey_key" ON "Deployment"("apiKey");

-- CreateIndex
CREATE INDEX "UsageEvent_apiKey_timestamp_idx" ON "UsageEvent"("apiKey", "timestamp");

-- CreateIndex
CREATE INDEX "UsageEvent_deploymentId_timestamp_idx" ON "UsageEvent"("deploymentId", "timestamp");
