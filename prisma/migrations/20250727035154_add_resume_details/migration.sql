/*
  Warnings:

  - You are about to drop the column `aiSummary` on the `IndustryInsight` table. All the data in the column will be lost.
  - You are about to drop the column `certificates` on the `IndustryInsight` table. All the data in the column will be lost.
  - You are about to drop the column `domains` on the `IndustryInsight` table. All the data in the column will be lost.
  - You are about to drop the column `jobOpportunities` on the `IndustryInsight` table. All the data in the column will be lost.
  - You are about to drop the column `learningResources` on the `IndustryInsight` table. All the data in the column will be lost.
  - You are about to drop the column `topCompanies` on the `IndustryInsight` table. All the data in the column will be lost.
  - You are about to drop the `ChatMessage` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ChatMessage" DROP CONSTRAINT "ChatMessage_userId_fkey";

-- AlterTable
ALTER TABLE "IndustryInsight" DROP COLUMN "aiSummary",
DROP COLUMN "certificates",
DROP COLUMN "domains",
DROP COLUMN "jobOpportunities",
DROP COLUMN "learningResources",
DROP COLUMN "topCompanies";

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN     "details" JSONB;

-- DropTable
DROP TABLE "ChatMessage";
