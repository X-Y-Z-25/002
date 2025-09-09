/*
  Warnings:

  - You are about to drop the column `detailsJson` on the `Resume` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "IndustryInsight" ADD COLUMN     "aiSummary" TEXT,
ADD COLUMN     "certifications" TEXT[],
ADD COLUMN     "domains" TEXT[],
ADD COLUMN     "jobOpportunities" JSONB[],
ADD COLUMN     "learningResources" TEXT[],
ADD COLUMN     "topCompanies" TEXT[];

-- AlterTable
ALTER TABLE "Resume" DROP COLUMN "detailsJson";
