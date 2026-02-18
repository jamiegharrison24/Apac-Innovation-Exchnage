/*
  Warnings:

  - You are about to drop the column `details` on the `Event` table. All the data in the column will be lost.
  - You are about to drop the column `eventDate` on the `Event` table. All the data in the column will be lost.
  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Channel` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ChannelItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Course` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CourseMedia` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CourseSkill` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `EventMedia` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `EventSkill` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `FurtherReading` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KeyFact` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Media` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `News` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NewsAIFacts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NewsCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NewsMedia` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NewsSkill` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RelatedArticle` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `description` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `imageUrl` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `location` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startsAt` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `summary` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `timezone` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Event` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "VisualizationType" AS ENUM ('chart', 'graph', 'table', 'image');

-- DropForeignKey
ALTER TABLE "ChannelItem" DROP CONSTRAINT "ChannelItem_channelId_fkey";

-- DropForeignKey
ALTER TABLE "ChannelItem" DROP CONSTRAINT "ChannelItem_newsId_fkey";

-- DropForeignKey
ALTER TABLE "CourseMedia" DROP CONSTRAINT "CourseMedia_courseId_fkey";

-- DropForeignKey
ALTER TABLE "CourseMedia" DROP CONSTRAINT "CourseMedia_mediaId_fkey";

-- DropForeignKey
ALTER TABLE "CourseSkill" DROP CONSTRAINT "CourseSkill_courseId_fkey";

-- DropForeignKey
ALTER TABLE "CourseSkill" DROP CONSTRAINT "CourseSkill_skillId_fkey";

-- DropForeignKey
ALTER TABLE "EventMedia" DROP CONSTRAINT "EventMedia_eventId_fkey";

-- DropForeignKey
ALTER TABLE "EventMedia" DROP CONSTRAINT "EventMedia_mediaId_fkey";

-- DropForeignKey
ALTER TABLE "EventSkill" DROP CONSTRAINT "EventSkill_eventId_fkey";

-- DropForeignKey
ALTER TABLE "EventSkill" DROP CONSTRAINT "EventSkill_skillId_fkey";

-- DropForeignKey
ALTER TABLE "FurtherReading" DROP CONSTRAINT "FurtherReading_newsId_fkey";

-- DropForeignKey
ALTER TABLE "KeyFact" DROP CONSTRAINT "KeyFact_newsId_fkey";

-- DropForeignKey
ALTER TABLE "News" DROP CONSTRAINT "News_authorId_fkey";

-- DropForeignKey
ALTER TABLE "NewsAIFacts" DROP CONSTRAINT "NewsAIFacts_newsId_fkey";

-- DropForeignKey
ALTER TABLE "NewsCategory" DROP CONSTRAINT "NewsCategory_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "NewsCategory" DROP CONSTRAINT "NewsCategory_newsId_fkey";

-- DropForeignKey
ALTER TABLE "NewsMedia" DROP CONSTRAINT "NewsMedia_mediaId_fkey";

-- DropForeignKey
ALTER TABLE "NewsMedia" DROP CONSTRAINT "NewsMedia_newsId_fkey";

-- DropForeignKey
ALTER TABLE "NewsSkill" DROP CONSTRAINT "NewsSkill_newsId_fkey";

-- DropForeignKey
ALTER TABLE "NewsSkill" DROP CONSTRAINT "NewsSkill_skillId_fkey";

-- DropForeignKey
ALTER TABLE "RelatedArticle" DROP CONSTRAINT "RelatedArticle_newsId_fkey";

-- DropForeignKey
ALTER TABLE "RelatedArticle" DROP CONSTRAINT "RelatedArticle_relatedId_fkey";

-- AlterTable
ALTER TABLE "Event" DROP COLUMN "details",
DROP COLUMN "eventDate",
ADD COLUMN     "attendees" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "benefits" TEXT[],
ADD COLUMN     "capacity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "communityFocus" TEXT[],
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "endsAt" TIMESTAMP(3),
ADD COLUMN     "imageUrl" TEXT NOT NULL,
ADD COLUMN     "keyHighlights" TEXT[],
ADD COLUMN     "location" TEXT NOT NULL,
ADD COLUMN     "spotsLeft" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "startsAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "summary" TEXT NOT NULL,
ADD COLUMN     "tags" TEXT[],
ADD COLUMN     "timezone" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "Category";

-- DropTable
DROP TABLE "Channel";

-- DropTable
DROP TABLE "ChannelItem";

-- DropTable
DROP TABLE "Course";

-- DropTable
DROP TABLE "CourseMedia";

-- DropTable
DROP TABLE "CourseSkill";

-- DropTable
DROP TABLE "EventMedia";

-- DropTable
DROP TABLE "EventSkill";

-- DropTable
DROP TABLE "FurtherReading";

-- DropTable
DROP TABLE "KeyFact";

-- DropTable
DROP TABLE "Media";

-- DropTable
DROP TABLE "News";

-- DropTable
DROP TABLE "NewsAIFacts";

-- DropTable
DROP TABLE "NewsCategory";

-- DropTable
DROP TABLE "NewsMedia";

-- DropTable
DROP TABLE "NewsSkill";

-- DropTable
DROP TABLE "RelatedArticle";

-- DropEnum
DROP TYPE "AIFactsVersion";

-- DropEnum
DROP TYPE "ChannelStrategy";

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT,
    "organization" TEXT,
    "avatar" TEXT,
    "bio" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsArticle" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "readTime" TEXT,
    "tags" TEXT[],
    "heroImageUrl" TEXT,
    "heroImageAlt" TEXT,
    "content" TEXT NOT NULL,
    "category" TEXT,
    "sourceUrl" TEXT,
    "updatedAtRaw" TIMESTAMP(3),
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "categoryId" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "formattedDate" TEXT,
    "summary" TEXT NOT NULL,
    "pageCount" INTEGER NOT NULL,
    "coverImage" TEXT,
    "downloadUrl" TEXT,
    "tags" TEXT[],
    "downloads" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "shares" INTEGER NOT NULL DEFAULT 0,
    "readingTime" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,
    "keyFindings" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReportCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportAuthor" (
    "reportId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ReportAuthor_pkey" PRIMARY KEY ("reportId","profileId")
);

-- CreateTable
CREATE TABLE "ReportSection" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReportSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportVisualization" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "VisualizationType" NOT NULL,
    "description" TEXT,
    "dataSource" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReportVisualization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventFAQ" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventFAQ_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventSpeaker" (
    "eventId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "EventSpeaker_pkey" PRIMARY KEY ("eventId","profileId")
);

-- CreateTable
CREATE TABLE "_NewsRelated" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_NewsRelated_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_RelatedReports" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RelatedReports_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_SimilarEvents" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_SimilarEvents_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "NewsArticle_date_idx" ON "NewsArticle"("date");

-- CreateIndex
CREATE INDEX "NewsArticle_authorId_idx" ON "NewsArticle"("authorId");

-- CreateIndex
CREATE UNIQUE INDEX "Report_slug_key" ON "Report"("slug");

-- CreateIndex
CREATE INDEX "Report_date_idx" ON "Report"("date");

-- CreateIndex
CREATE INDEX "Report_categoryId_idx" ON "Report"("categoryId");

-- CreateIndex
CREATE INDEX "ReportAuthor_profileId_idx" ON "ReportAuthor"("profileId");

-- CreateIndex
CREATE INDEX "ReportSection_reportId_order_idx" ON "ReportSection"("reportId", "order");

-- CreateIndex
CREATE INDEX "ReportVisualization_sectionId_idx" ON "ReportVisualization"("sectionId");

-- CreateIndex
CREATE INDEX "EventFAQ_eventId_idx" ON "EventFAQ"("eventId");

-- CreateIndex
CREATE INDEX "EventSpeaker_profileId_idx" ON "EventSpeaker"("profileId");

-- CreateIndex
CREATE INDEX "_NewsRelated_B_index" ON "_NewsRelated"("B");

-- CreateIndex
CREATE INDEX "_RelatedReports_B_index" ON "_RelatedReports"("B");

-- CreateIndex
CREATE INDEX "_SimilarEvents_B_index" ON "_SimilarEvents"("B");

-- CreateIndex
CREATE INDEX "Event_startsAt_idx" ON "Event"("startsAt");

-- CreateIndex
CREATE INDEX "Event_timezone_idx" ON "Event"("timezone");

-- AddForeignKey
ALTER TABLE "NewsArticle" ADD CONSTRAINT "NewsArticle_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ReportCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportAuthor" ADD CONSTRAINT "ReportAuthor_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportAuthor" ADD CONSTRAINT "ReportAuthor_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportSection" ADD CONSTRAINT "ReportSection_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportVisualization" ADD CONSTRAINT "ReportVisualization_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "ReportSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventFAQ" ADD CONSTRAINT "EventFAQ_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventSpeaker" ADD CONSTRAINT "EventSpeaker_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventSpeaker" ADD CONSTRAINT "EventSpeaker_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_NewsRelated" ADD CONSTRAINT "_NewsRelated_A_fkey" FOREIGN KEY ("A") REFERENCES "NewsArticle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_NewsRelated" ADD CONSTRAINT "_NewsRelated_B_fkey" FOREIGN KEY ("B") REFERENCES "NewsArticle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RelatedReports" ADD CONSTRAINT "_RelatedReports_A_fkey" FOREIGN KEY ("A") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RelatedReports" ADD CONSTRAINT "_RelatedReports_B_fkey" FOREIGN KEY ("B") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SimilarEvents" ADD CONSTRAINT "_SimilarEvents_A_fkey" FOREIGN KEY ("A") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SimilarEvents" ADD CONSTRAINT "_SimilarEvents_B_fkey" FOREIGN KEY ("B") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
