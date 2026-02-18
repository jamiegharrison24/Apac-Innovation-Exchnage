// Profile Management Types
import type {
  ApiUserProfile,
  ApiEmployment,
  ApiEducation,
  ApiCertification,
  ApiUserSkill,
  ApiSocialLinks,
  ApiUserInnovationArea,
  ApiUserCollaborationInterest,
  ApiAvailability,
  ApiPrivacySettings,
  ApiEmploymentRequest,
  ApiEducationRequest,
  ApiCertificationRequest,
  ApiSkillRequest,
  ApiSocialLinksRequest,
  ApiAvailabilityRequest,
  ApiPrivacySettingsRequest,
  ApiPersonalInfoRequest,
} from '@/lib/types';

// ============================================
// Core Entity Types (Direct API Types)
// ============================================

export type UserProfile = ApiUserProfile;
export type Employment = ApiEmployment;
export type Education = ApiEducation;
export type Certification = ApiCertification;
export type UserSkill = ApiUserSkill;
export type SocialLinks = ApiSocialLinks;
export type UserInnovationArea = ApiUserInnovationArea;
export type UserCollaborationInterest = ApiUserCollaborationInterest;
export type Availability = ApiAvailability;
export type PrivacySettings = ApiPrivacySettings;

// ============================================
// Form Data Types (Direct API Request Types)
// ============================================

export type PersonalInfoFormData = ApiPersonalInfoRequest;
export type EmploymentFormData = ApiEmploymentRequest;
export type EducationFormData = ApiEducationRequest;
export type CertificationFormData = ApiCertificationRequest;
export type SkillFormData = ApiSkillRequest;
export type SocialLinksFormData = ApiSocialLinksRequest;
export type AvailabilityFormData = ApiAvailabilityRequest;
export type PrivacySettingsFormData = ApiPrivacySettingsRequest;

// ProfileData now directly matches the API response from /api/profile/me
export type ProfileData = ApiUserProfile;

// Re-export shared types for backward compatibility
export type { ProfileSectionType, BaseItem } from '@/lib/types';
