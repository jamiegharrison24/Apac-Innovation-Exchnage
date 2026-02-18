-- AlterTable
ALTER TABLE "User" ADD COLUMN     "geographicPreferences" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "industryFocus" TEXT[] DEFAULT ARRAY[]::TEXT[];
