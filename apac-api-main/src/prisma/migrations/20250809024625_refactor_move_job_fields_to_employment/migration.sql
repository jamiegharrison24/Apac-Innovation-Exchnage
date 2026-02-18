/*
  Warnings:

  - You are about to drop the column `jobTitle` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `organisation` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `primaryIndustrySector` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Employment" ADD COLUMN     "isCurrent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "primaryIndustrySector" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "jobTitle",
DROP COLUMN "organisation",
DROP COLUMN "primaryIndustrySector";

-- CreateIndex
CREATE INDEX "Employment_userId_isCurrent_idx" ON "Employment"("userId", "isCurrent");
