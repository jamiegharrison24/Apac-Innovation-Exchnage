-- CreateIndex
CREATE INDEX "Certification_userId_issueDate_idx" ON "Certification"("userId", "issueDate");

-- CreateIndex
CREATE INDEX "Certification_issuer_idx" ON "Certification"("issuer");

-- CreateIndex
CREATE INDEX "Certification_name_idx" ON "Certification"("name");

-- CreateIndex
CREATE INDEX "Certification_expiryDate_idx" ON "Certification"("expiryDate");

-- CreateIndex
CREATE INDEX "Education_userId_startDate_idx" ON "Education"("userId", "startDate");

-- CreateIndex
CREATE INDEX "Education_institution_idx" ON "Education"("institution");

-- CreateIndex
CREATE INDEX "Education_degree_idx" ON "Education"("degree");

-- CreateIndex
CREATE INDEX "Employment_userId_startDate_idx" ON "Employment"("userId", "startDate");

-- CreateIndex
CREATE INDEX "Employment_primaryIndustrySector_idx" ON "Employment"("primaryIndustrySector");

-- CreateIndex
CREATE INDEX "Employment_company_idx" ON "Employment"("company");

-- CreateIndex
CREATE INDEX "Employment_userId_primaryIndustrySector_idx" ON "Employment"("userId", "primaryIndustrySector");

-- CreateIndex
CREATE INDEX "PrivacySettings_profileVisibility_idx" ON "PrivacySettings"("profileVisibility");

-- CreateIndex
CREATE INDEX "PrivacySettings_showInSearch_idx" ON "PrivacySettings"("showInSearch");

-- CreateIndex
CREATE INDEX "PrivacySettings_appearInSuggestions_idx" ON "PrivacySettings"("appearInSuggestions");

-- CreateIndex
CREATE INDEX "PrivacySettings_profileVisibility_showInSearch_idx" ON "PrivacySettings"("profileVisibility", "showInSearch");

-- CreateIndex
CREATE INDEX "Skill_name_idx" ON "Skill"("name");

-- CreateIndex
CREATE INDEX "User_displayName_idx" ON "User"("displayName");

-- CreateIndex
CREATE INDEX "User_profileCompletionPercentage_idx" ON "User"("profileCompletionPercentage");

-- CreateIndex
CREATE INDEX "User_onboardingCompleted_idx" ON "User"("onboardingCompleted");

-- CreateIndex
CREATE INDEX "User_industryFocus_idx" ON "User"("industryFocus");

-- CreateIndex
CREATE INDEX "User_geographicPreferences_idx" ON "User"("geographicPreferences");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- CreateIndex
CREATE INDEX "User_displayName_onboardingCompleted_idx" ON "User"("displayName", "onboardingCompleted");

-- CreateIndex
CREATE INDEX "UserCollaborationInterest_collaborationInterestId_idx" ON "UserCollaborationInterest"("collaborationInterestId");

-- CreateIndex
CREATE INDEX "UserCollaborationInterest_userId_idx" ON "UserCollaborationInterest"("userId");

-- CreateIndex
CREATE INDEX "UserInnovationArea_innovationAreaId_idx" ON "UserInnovationArea"("innovationAreaId");

-- CreateIndex
CREATE INDEX "UserInnovationArea_userId_idx" ON "UserInnovationArea"("userId");

-- CreateIndex
CREATE INDEX "UserSkill_userId_idx" ON "UserSkill"("userId");

-- CreateIndex
CREATE INDEX "UserSkill_skillId_idx" ON "UserSkill"("skillId");

-- CreateIndex
CREATE INDEX "UserSkill_type_idx" ON "UserSkill"("type");

-- CreateIndex
CREATE INDEX "UserSkill_skillId_type_idx" ON "UserSkill"("skillId", "type");

-- CreateIndex
CREATE INDEX "UserSkill_userId_type_idx" ON "UserSkill"("userId", "type");
