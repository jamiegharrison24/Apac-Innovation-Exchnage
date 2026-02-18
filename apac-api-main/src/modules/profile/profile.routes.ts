import { Router } from 'express';
import * as ProfileController from './profile.controller';
import { authenticateToken, optionalAuthenticateToken } from '../../middleware/auth.middleware';
import {
  discoveryRateLimiter,
  similarProfilesRateLimiter,
  skillExchangeRateLimiter
} from '../../middleware/rate-limit.middleware';
import {
  validateBody,
  personalInfoSchema,
  employmentSchema,
  updateEmploymentSchema,
  skillSchema,
  updateSkillSchema,
  avatarSchema,
  educationSchema,
  updateEducationSchema,
  certificationSchema,
  updateCertificationSchema,
  socialLinksSchema,
  innovationAreasSchema,
  collaborationInterestsSchema,
  availabilitySchema,
  privacySettingsSchema,
  collaborationTargetingSchema
} from './profile.validator';

const router = Router();

// ==================== PUBLIC DISCOVERY ENDPOINTS ====================

router.get('/search/skills', discoveryRateLimiter, ProfileController.searchProfilesBySkills);

router.get('/discover', optionalAuthenticateToken, discoveryRateLimiter, ProfileController.discoverProfiles);

// ==================== AUTHENTICATED PROFILE ENDPOINTS ====================

router.get('/me', authenticateToken, ProfileController.getMyProfile);

// ==================== PERSONAL INFORMATION MANAGEMENT ====================

router.patch('/personal-info', authenticateToken, validateBody(personalInfoSchema), ProfileController.updateProfile);

router.put('/personal-info', authenticateToken, validateBody(personalInfoSchema), ProfileController.updateProfile);

// ==================== EMPLOYMENT HISTORY MANAGEMENT ====================

router.get('/employment/:userId', authenticateToken, ProfileController.listEmployment);

router.get('/employment', authenticateToken, ProfileController.listEmployment);

router.post('/employment', authenticateToken, validateBody(employmentSchema), ProfileController.addEmployment);

router.patch('/employment/:id', authenticateToken, validateBody(updateEmploymentSchema), ProfileController.modifyEmployment);

router.put('/employment/:id', authenticateToken, validateBody(updateEmploymentSchema), ProfileController.modifyEmployment);

router.delete('/employment/:id', authenticateToken, ProfileController.removeEmployment);

// ==================== SKILLS MANAGEMENT ====================

router.get('/skills/all', ProfileController.listAllSkills);

router.get('/skills/:userId', authenticateToken, ProfileController.listSkills);

router.get('/skills', authenticateToken, ProfileController.listSkills);

router.post('/skills', authenticateToken, validateBody(skillSchema), ProfileController.addSkill);

router.patch('/skills/:id', authenticateToken, validateBody(updateSkillSchema), ProfileController.modifySkill);

router.put('/skills/:id', authenticateToken, validateBody(updateSkillSchema), ProfileController.modifySkill);

router.delete('/skills/:id', authenticateToken, ProfileController.removeSkill);

// ==================== PROFILE IMAGE MANAGEMENT ====================

router.post('/avatar', authenticateToken, validateBody(avatarSchema), ProfileController.uploadAvatar);

router.delete('/avatar', authenticateToken, ProfileController.removeAvatar);

// ==================== EDUCATION MANAGEMENT ====================

router.get('/education/:userId', authenticateToken, ProfileController.listEducation);

router.get('/education', authenticateToken, ProfileController.listEducation);

router.post('/education', authenticateToken, validateBody(educationSchema), ProfileController.addEducation);

router.patch('/education/:id', authenticateToken, validateBody(updateEducationSchema), ProfileController.modifyEducation);

router.put('/education/:id', authenticateToken, validateBody(updateEducationSchema), ProfileController.modifyEducation);

router.delete('/education/:id', authenticateToken, ProfileController.removeEducation);

// ==================== CERTIFICATIONS MANAGEMENT ====================

router.get('/certifications/:userId', authenticateToken, ProfileController.listCertifications);

router.get('/certifications', authenticateToken, ProfileController.listCertifications);

router.post('/certifications', authenticateToken, validateBody(certificationSchema), ProfileController.addCertification);

router.patch('/certifications/:id', authenticateToken, validateBody(updateCertificationSchema), ProfileController.modifyCertification);

router.put('/certifications/:id', authenticateToken, validateBody(updateCertificationSchema), ProfileController.modifyCertification);

router.delete('/certifications/:id', authenticateToken, ProfileController.removeCertification);

// ==================== SOCIAL LINKS MANAGEMENT ====================

router.get('/social-links', authenticateToken, ProfileController.getUserSocialLinks);

router.put('/social-links', authenticateToken, validateBody(socialLinksSchema), ProfileController.updateSocialLinks);

// ==================== INNOVATION AREAS MANAGEMENT ====================

router.get('/innovation-areas/all', ProfileController.listAllInnovationAreas);

router.get('/innovation-areas', authenticateToken, ProfileController.listUserInnovationAreas);

router.put('/innovation-areas', authenticateToken, validateBody(innovationAreasSchema), ProfileController.updateInnovationAreas);

// ==================== COLLABORATION INTERESTS MANAGEMENT ====================

router.get('/collaboration-interests/all', ProfileController.listAllCollaborationInterests);

router.get('/collaboration-interests', authenticateToken, ProfileController.listUserCollaborationInterests);

router.put('/collaboration-interests', authenticateToken, validateBody(collaborationInterestsSchema), ProfileController.updateCollaborationInterests);

// ==================== AVAILABILITY MANAGEMENT ====================

router.get('/availability', authenticateToken, ProfileController.getUserAvailability);

router.put('/availability', authenticateToken, validateBody(availabilitySchema), ProfileController.updateUserAvailability);

// ==================== PRIVACY SETTINGS MANAGEMENT ====================

router.get('/privacy-settings', authenticateToken, ProfileController.getUserPrivacySettings);

router.put('/privacy-settings', authenticateToken, validateBody(privacySettingsSchema), ProfileController.updateUserPrivacySettings);

// ==================== COLLABORATION TARGETING MANAGEMENT ====================

router.get('/collaboration-targeting', authenticateToken, ProfileController.getCollaborationTargeting);

router.put('/collaboration-targeting', authenticateToken, validateBody(collaborationTargetingSchema), ProfileController.updateCollaborationTargeting);

// ==================== DISCOVERY PROFILE ENDPOINTS ====================

router.get('/:userId/similar', optionalAuthenticateToken, similarProfilesRateLimiter, ProfileController.getProfileSimilar);

router.get('/:userId/skill-exchange', optionalAuthenticateToken, skillExchangeRateLimiter, ProfileController.getProfileSkillExchange);

router.get('/:userId', optionalAuthenticateToken, ProfileController.getProfile);

export default router;