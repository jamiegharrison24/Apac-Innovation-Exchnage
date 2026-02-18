/**
 * Shared Types
 *
 * Types used by both onboarding and profile management systems.
 * These types ensure data consistency across the entire user journey.
 */

import type {
  ApiEmploymentRequest,
  ApiEducationRequest,
  ApiCertificationRequest,
  ApiSkillRequest,
  ApiSocialLinksRequest,
  ApiAvailabilityRequest,
  ApiPrivacySettingsRequest,
  ApiPersonalInfoRequest,
  ApiInnovationAreasRequest,
  ApiCollaborationInterestsRequest,
} from './api.types';

// ============================================
// Form Data Types (Direct API Request Types)
// ============================================

// Re-export API request types with semantic names for forms
export type PersonalInfoFormData = ApiPersonalInfoRequest;
export type EmploymentFormData = ApiEmploymentRequest;
export type EducationFormData = ApiEducationRequest;
export type CertificationFormData = ApiCertificationRequest;
export type SkillFormData = ApiSkillRequest;
export type SocialLinksFormData = ApiSocialLinksRequest;
export type AvailabilityFormData = ApiAvailabilityRequest;
export type PrivacySettingsFormData = ApiPrivacySettingsRequest;
export type InnovationAreasFormData = ApiInnovationAreasRequest;
export type CollaborationInterestsFormData = ApiCollaborationInterestsRequest;

// ============================================
// Section Identifiers
// ============================================

export type ProfileSectionType =
  | 'personalInfo'
  | 'employment'
  | 'education'
  | 'certifications'
  | 'skills'
  | 'innovationAreas'
  | 'collaborationInterests'
  | 'availability'
  | 'socialLinks';

// ============================================
// Onboarding Types
// ============================================

export type OnboardingStep =
  | 'personal-information'
  | 'expertise-interest'
  | 'collaboration'
  | 'privacy-settings';

// Re-export privacy form data from schema
export type { OnboardingPrivacyFormData } from '@/lib/schemas/privacy';

// ============================================
// Base Interfaces
// ============================================

export interface BaseItem {
  id: string;
}

// ============================================
// Frontend-Enhanced Types
// ============================================

/**
 * Enhanced collaboration goal with descriptive text
 * Frontend enhancement - not yet in backend
 */
export interface CollaborationGoal {
  interestId: string; // Maps to API collaborationInterestIds
  goalDescriptor: string; // User-friendly description of the goal
}

/**
 * Enhanced innovation area with additional metadata
 * Frontend enhancement - backend only stores IDs
 */
export interface InnovationAreaLocal {
  areaId: string; // Maps to API innovationAreaIds
  areaName?: string; // Display name (resolved from reference data)
  expertiseLevel: 'Learning' | 'Intermediate' | 'Advanced' | 'Expert';
  yearsExperience: string;
  description?: string;
  currentFocus?: boolean;
}

/**
 * Enhanced collaboration interest for frontend
 * Combines backend ID with frontend metadata
 */
export interface CollaborationInterestLocal {
  id: string;
  type:
    | 'Joint Venture'
    | 'Partnership'
    | 'Investment'
    | 'Knowledge Exchange'
    | 'Market Entry'
    | 'Research Collaboration';
  description: string;
  geographicFocus: string[];
  companySizePreference: 'Startup' | 'SME' | 'Enterprise' | 'Academic' | 'Any';
  industryFocus: string[];
  timeframe: 'Immediate' | '3 months' | '6 months' | '1 year' | 'Long-term';
}

/**
 * Knowledge exchange structure for frontend
 * More detailed than backend's simple arrays
 */
export interface KnowledgeExchangeLocal {
  id: string;
  canOffer: {
    areas: string[];
    description: string;
    format: string[];
  };
  seeking: {
    areas: string[];
    description: string;
    urgency: 'Low' | 'Medium' | 'High';
  };
}

// ============================================
// Type Guards
// ============================================

export function isBaseItem(item: unknown): item is BaseItem {
  return typeof item === 'object' && item !== null && 'id' in item;
}
