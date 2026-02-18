-- AlterTable
ALTER TABLE "User" ADD COLUMN     "languagesSpoken" TEXT[] DEFAULT ARRAY[]::TEXT[];
