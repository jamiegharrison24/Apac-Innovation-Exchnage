-- CreateEnum
CREATE TYPE "AIFactsVersion" AS ENUM ('V1', 'V2');

-- CreateTable
CREATE TABLE "NewsAIFacts" (
    "newsId" TEXT NOT NULL,
    "v1Facts" JSONB NOT NULL,
    "v2Facts" JSONB,
    "currentVersion" "AIFactsVersion" NOT NULL DEFAULT 'V1',
    "regenUsed" BOOLEAN NOT NULL DEFAULT false,
    "sourceHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsAIFacts_pkey" PRIMARY KEY ("newsId")
);

-- CreateTable
CREATE TABLE "RelatedArticle" (
    "id" TEXT NOT NULL,
    "newsId" TEXT NOT NULL,
    "relatedId" TEXT NOT NULL,
    "rank" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RelatedArticle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RelatedArticle_newsId_rank_idx" ON "RelatedArticle"("newsId", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "RelatedArticle_newsId_relatedId_key" ON "RelatedArticle"("newsId", "relatedId");

-- AddForeignKey
ALTER TABLE "NewsAIFacts" ADD CONSTRAINT "NewsAIFacts_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelatedArticle" ADD CONSTRAINT "RelatedArticle_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelatedArticle" ADD CONSTRAINT "RelatedArticle_relatedId_fkey" FOREIGN KEY ("relatedId") REFERENCES "News"("id") ON DELETE CASCADE ON UPDATE CASCADE;
