// Onboarding Types - Re-exports from centralized types

// Import from centralized types
import type {
  OnboardingStep,
  OnboardingStorageData,
  OnboardingProgress,
  OnboardingStepInfo,
} from '@/lib/types';
import { STORAGE_KEYS, STORAGE_EXPIRY } from '@/lib/types';
import type { OnboardingPersonalInfoFormData } from '@/lib/schemas/personal-info';
import type { OnboardingExpertiseInterestFormData } from '@/lib/schemas/expertise-interest';
import type { OnboardingParticipationFormData } from '@/lib/schemas/participation';
import type { OnboardingCollaborationFormData } from '@/lib/schemas/collaboration';
import type { OnboardingPrivacyFormData } from '@/lib/schemas/privacy';

// export to parent scope
export type {
  OnboardingStep,
  OnboardingStorageData,
  OnboardingProgress,
  OnboardingStepInfo,
  OnboardingPersonalInfoFormData,
  OnboardingParticipationFormData,
  OnboardingCollaborationFormData,
  OnboardingPrivacyFormData,
  OnboardingExpertiseInterestFormData,
};

export const STORAGE_KEY = STORAGE_KEYS.ONBOARDING_DATA;
export const STORAGE_EXPIRY_HOURS = STORAGE_EXPIRY.ONBOARDING_HOURS;
