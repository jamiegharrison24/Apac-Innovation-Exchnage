/*
  Warnings:

  - You are about to drop the column `linkedinUrl` on the `User` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "AvailabilityStatus" AS ENUM ('Available', 'Busy', 'Away');

-- CreateEnum
CREATE TYPE "LocationPreference" AS ENUM ('Remote', 'InPerson', 'Both');

-- CreateEnum
CREATE TYPE "KnowledgeExchangeType" AS ENUM ('Offering', 'Seeking');

-- CreateEnum
CREATE TYPE "ProfileVisibility" AS ENUM ('public', 'members', 'private');

-- CreateEnum
CREATE TYPE "MessagingOptions" AS ENUM ('everyone', 'connections', 'off');

-- AlterTable
ALTER TABLE "User" DROP COLUMN "linkedinUrl";

-- CreateTable
CREATE TABLE "Education" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "degree" TEXT NOT NULL,
    "institution" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "description" TEXT,

    CONSTRAINT "Education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "issueDate" TIMESTAMP(3) NOT NULL,
    "expiryDate" TIMESTAMP(3),
    "credentialId" TEXT,

    CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InnovationArea" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "InnovationArea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserInnovationArea" (
    "userId" TEXT NOT NULL,
    "innovationAreaId" TEXT NOT NULL,

    CONSTRAINT "UserInnovationArea_pkey" PRIMARY KEY ("userId","innovationAreaId")
);

-- CreateTable
CREATE TABLE "CollaborationInterest" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "CollaborationInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserCollaborationInterest" (
    "userId" TEXT NOT NULL,
    "collaborationInterestId" TEXT NOT NULL,

    CONSTRAINT "UserCollaborationInterest_pkey" PRIMARY KEY ("userId","collaborationInterestId")
);

-- CreateTable
CREATE TABLE "Availability" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "AvailabilityStatus" NOT NULL DEFAULT 'Available',
    "availableForTypes" TEXT[],
    "timeCommitment" TEXT,
    "preferredMeetingTimes" TEXT[],
    "location" "LocationPreference" NOT NULL DEFAULT 'Both',
    "responseTime" TEXT,
    "nextAvailable" TIMESTAMP(3),

    CONSTRAINT "Availability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeExchange" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "KnowledgeExchange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserKnowledgeExchange" (
    "userId" TEXT NOT NULL,
    "knowledgeExchangeId" TEXT NOT NULL,
    "type" "KnowledgeExchangeType" NOT NULL,

    CONSTRAINT "UserKnowledgeExchange_pkey" PRIMARY KEY ("userId","knowledgeExchangeId")
);

-- CreateTable
CREATE TABLE "PrivacySettings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "profileVisibility" "ProfileVisibility" NOT NULL DEFAULT 'members',
    "showInSearch" BOOLEAN NOT NULL DEFAULT true,
    "appearInSuggestions" BOOLEAN NOT NULL DEFAULT true,
    "messagingOptions" "MessagingOptions" NOT NULL DEFAULT 'connections',
    "newsletter" BOOLEAN NOT NULL DEFAULT true,
    "recommendedMatches" BOOLEAN NOT NULL DEFAULT true,
    "industryAlert" BOOLEAN NOT NULL DEFAULT true,
    "marketingEmails" BOOLEAN NOT NULL DEFAULT false,
    "profileAnalytics" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PrivacySettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialLinks" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "linkedinUrl" TEXT,
    "githubUrl" TEXT,
    "twitterUrl" TEXT,
    "websiteUrl" TEXT,

    CONSTRAINT "SocialLinks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Education_userId_idx" ON "Education"("userId");

-- CreateIndex
CREATE INDEX "Certification_userId_idx" ON "Certification"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "InnovationArea_name_key" ON "InnovationArea"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CollaborationInterest_name_key" ON "CollaborationInterest"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Availability_userId_key" ON "Availability"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeExchange_name_key" ON "KnowledgeExchange"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PrivacySettings_userId_key" ON "PrivacySettings"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SocialLinks_userId_key" ON "SocialLinks"("userId");

-- AddForeignKey
ALTER TABLE "Education" ADD CONSTRAINT "Education_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certification" ADD CONSTRAINT "Certification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInnovationArea" ADD CONSTRAINT "UserInnovationArea_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInnovationArea" ADD CONSTRAINT "UserInnovationArea_innovationAreaId_fkey" FOREIGN KEY ("innovationAreaId") REFERENCES "InnovationArea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCollaborationInterest" ADD CONSTRAINT "UserCollaborationInterest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCollaborationInterest" ADD CONSTRAINT "UserCollaborationInterest_collaborationInterestId_fkey" FOREIGN KEY ("collaborationInterestId") REFERENCES "CollaborationInterest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Availability" ADD CONSTRAINT "Availability_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserKnowledgeExchange" ADD CONSTRAINT "UserKnowledgeExchange_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserKnowledgeExchange" ADD CONSTRAINT "UserKnowledgeExchange_knowledgeExchangeId_fkey" FOREIGN KEY ("knowledgeExchangeId") REFERENCES "KnowledgeExchange"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivacySettings" ADD CONSTRAINT "PrivacySettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialLinks" ADD CONSTRAINT "SocialLinks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
