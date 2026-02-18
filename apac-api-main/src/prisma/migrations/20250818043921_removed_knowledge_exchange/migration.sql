/*
  Warnings:

  - You are about to drop the `KnowledgeExchange` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserKnowledgeExchange` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserKnowledgeExchange" DROP CONSTRAINT "UserKnowledgeExchange_knowledgeExchangeId_fkey";

-- DropForeignKey
ALTER TABLE "UserKnowledgeExchange" DROP CONSTRAINT "UserKnowledgeExchange_userId_fkey";

-- DropTable
DROP TABLE "KnowledgeExchange";

-- DropTable
DROP TABLE "UserKnowledgeExchange";

-- DropEnum
DROP TYPE "KnowledgeExchangeType";
