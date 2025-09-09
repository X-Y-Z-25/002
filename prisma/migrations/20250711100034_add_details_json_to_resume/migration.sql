-- AlterTable
ALTER TABLE "Assessment" ADD COLUMN     "completeTestId" TEXT,
ADD COLUMN     "isCompleteTest" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN     "detailsJson" JSONB;

-- CreateTable
CREATE TABLE "CompleteTest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "aptitudeScore" DOUBLE PRECISION,
    "domainScore" DOUBLE PRECISION,
    "communicationScore" DOUBLE PRECISION,
    "overallScore" DOUBLE PRECISION,
    "status" TEXT NOT NULL,
    "failedRound" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompleteTest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CompleteTest_userId_idx" ON "CompleteTest"("userId");

-- AddForeignKey
ALTER TABLE "CompleteTest" ADD CONSTRAINT "CompleteTest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
