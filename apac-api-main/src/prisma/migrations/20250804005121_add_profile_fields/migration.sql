-- AlterTable
ALTER TABLE "User" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "jobTitle" TEXT,
ADD COLUMN     "mobile" TEXT,
ADD COLUMN     "organisation" TEXT,
ADD COLUMN     "primaryIndustrySector" TEXT,
ADD COLUMN     "profileCompletionPercentage" INTEGER NOT NULL DEFAULT 0;
