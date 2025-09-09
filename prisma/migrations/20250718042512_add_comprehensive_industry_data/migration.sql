/*
  Warnings:

  - You are about to drop the column `certifications` on the `IndustryInsight` table. All the data in the column will be lost.
  - The `domains` column on the `IndustryInsight` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `learningResources` column on the `IndustryInsight` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `topCompanies` column on the `IndustryInsight` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "IndustryInsight" DROP COLUMN "certifications",
ADD COLUMN     "certificates" JSONB[],
DROP COLUMN "domains",
ADD COLUMN     "domains" JSONB[],
DROP COLUMN "learningResources",
ADD COLUMN     "learningResources" JSONB[],
DROP COLUMN "topCompanies",
ADD COLUMN     "topCompanies" JSONB[];
