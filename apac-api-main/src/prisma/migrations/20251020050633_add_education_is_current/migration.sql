-- AlterTable
ALTER TABLE "Education" ADD COLUMN     "isCurrent" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Education_userId_isCurrent_idx" ON "Education"("userId", "isCurrent");
