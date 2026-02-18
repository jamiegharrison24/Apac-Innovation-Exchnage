// Profile Service Facade - exports all functions from sub-services for backward compatibility

// Discovery service exports (Public endpoints)
export { 
  getUserProfile,
  getPublicProfile,
  findProfilesBySkills,
  discoverProfilesService,
  getSimilarProfiles,
  getSkillExchangeMatches
} from './services/profile-discovery.service';

// Management service exports (Private/authenticated endpoints)
export {
  updatePersonalInfo,
  createEmployment,
  updateEmployment,
  deleteEmployment,
  getEmploymentHistory,
  createUserSkill,
  updateUserSkill,
  deleteUserSkill,
  getUserSkills,
  updateProfileImage,
  deleteProfileImage,
  getEducationHistory,
  createEducation,
  updateEducation,
  deleteEducation,
  getCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
  getSocialLinks,
  upsertSocialLinks,
  getInnovationAreas,
  getUserInnovationAreas,
  updateUserInnovationAreas,
  getCollaborationInterests,
  getUserCollaborationInterests,
  updateUserCollaborationInterests,
  getAvailability,
  upsertAvailability,
  getPrivacySettings,
  upsertPrivacySettings,
  getCollaborationTargetingPreferences,
  updateCollaborationTargetingPreferences
} from './services/profile-management.service';

// Common service exports
export {
  getAllSkills,
  updateUserProfileCompletion
} from './services/profile-common.service';