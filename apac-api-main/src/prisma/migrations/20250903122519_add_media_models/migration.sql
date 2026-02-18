/*
  Warnings:

  - You are about to drop the column `spotsLeft` on the `Event` table. All the data in the column will be lost.
  - You are about to drop the column `bucketUrl` on the `Media` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[slug]` on the table `Event` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `description` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `durationLabel` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `durationSeconds` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `publishedAt` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `videoUrl` to the `Media` table without a default value. This is not possible if the table is not empty.

*/

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('training', 'interview', 'webinar', 'presentation', 'podcast', 'lesson', 'other', 'video', 'audio');

-- CreateEnum
CREATE TYPE "MediaCategory" AS ENUM ('training', 'interview', 'webinar', 'presentation');


-- AlterTable
ALTER TABLE "Media" DROP COLUMN "bucketUrl",
ADD COLUMN     "authorName" TEXT,
ADD COLUMN     "category" "MediaCategory",
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "durationLabel" TEXT NOT NULL,
ADD COLUMN     "durationSeconds" INTEGER NOT NULL,
ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isTrending" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "likes" BIGINT NOT NULL DEFAULT 0,
ADD COLUMN     "publishedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "tags" TEXT[],
ADD COLUMN     "thumbnailAlt" TEXT,
ADD COLUMN     "thumbnailUrl" TEXT,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "trendingRank" INTEGER,
ADD COLUMN     "type" "MediaType" NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "videoUrl" TEXT NOT NULL,
ADD COLUMN     "views" BIGINT NOT NULL DEFAULT 0;


-- CreateTable
CREATE TABLE "MediaRelated" (
    "mediaId" TEXT NOT NULL,
    "relatedMediaId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "MediaRelated_pkey" PRIMARY KEY ("mediaId","relatedMediaId")
);


-- CreateIndex
CREATE INDEX "MediaRelated_relatedMediaId_idx" ON "MediaRelated"("relatedMediaId");






-- CreateIndex
CREATE INDEX "Media_publishedAt_idx" ON "Media"("publishedAt");

-- CreateIndex
CREATE INDEX "Media_isTrending_trendingRank_idx" ON "Media"("isTrending", "trendingRank");

-- CreateIndex
CREATE INDEX "Media_isFeatured_idx" ON "Media"("isFeatured");

-- CreateIndex
CREATE INDEX "Media_type_idx" ON "Media"("type");

-- CreateIndex
CREATE INDEX "Media_category_idx" ON "Media"("category");




-- AddForeignKey
ALTER TABLE "MediaRelated" ADD CONSTRAINT "MediaRelated_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaRelated" ADD CONSTRAINT "MediaRelated_relatedMediaId_fkey" FOREIGN KEY ("relatedMediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
