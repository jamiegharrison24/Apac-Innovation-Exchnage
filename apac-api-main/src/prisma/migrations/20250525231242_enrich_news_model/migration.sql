-- AlterTable
ALTER TABLE "News" ADD COLUMN     "authorId" TEXT,
ADD COLUMN     "readTime" TEXT,
ADD COLUMN     "summary" TEXT;

-- CreateTable
CREATE TABLE "KeyFact" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "newsId" TEXT NOT NULL,

    CONSTRAINT "KeyFact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FurtherReading" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "newsId" TEXT NOT NULL,

    CONSTRAINT "FurtherReading_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KeyFact" ADD CONSTRAINT "KeyFact_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FurtherReading" ADD CONSTRAINT "FurtherReading_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
