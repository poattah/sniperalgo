-- CreateTable
CREATE TABLE "ChartAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "bias" TEXT NOT NULL,
    "setup" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "invalidations" TEXT NOT NULL,
    "notes" TEXT,
    "aiModel" TEXT NOT NULL DEFAULT 'gpt-4-vision-preview',
    "processingTime" INTEGER
);
