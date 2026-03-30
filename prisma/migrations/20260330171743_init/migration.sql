-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerContact" TEXT NOT NULL DEFAULT '',
    "sourceType" TEXT NOT NULL DEFAULT 'OTHER',
    "sourceLabel" TEXT NOT NULL DEFAULT '',
    "title" TEXT NOT NULL,
    "rawMessage" TEXT NOT NULL DEFAULT '',
    "normalizedSummary" TEXT NOT NULL DEFAULT '',
    "requestedServiceType" TEXT NOT NULL DEFAULT '',
    "urgency" TEXT NOT NULL DEFAULT 'MEDIUM',
    "budgetSignal" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "locationText" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "estimatedValue" REAL,
    "followUpDate" DATETIME,
    "aiDraftReply" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT ''
);

-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "leadId" TEXT,
    "title" TEXT NOT NULL,
    "serviceType" TEXT NOT NULL DEFAULT '',
    "customerName" TEXT NOT NULL,
    "locationText" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'QUOTED',
    "quotedAmount" REAL,
    "finalAmount" REAL,
    "scheduledDate" DATETIME,
    "completedDate" DATETIME,
    "notes" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Job_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "actionType" TEXT NOT NULL,
    "description" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "businessName" TEXT NOT NULL DEFAULT 'My Business',
    "defaultReplyTone" TEXT NOT NULL DEFAULT 'friendly',
    "defaultFollowUpDays" INTEGER NOT NULL DEFAULT 3,
    "currencySymbol" TEXT NOT NULL DEFAULT '$',
    "theme" TEXT NOT NULL DEFAULT 'light'
);
