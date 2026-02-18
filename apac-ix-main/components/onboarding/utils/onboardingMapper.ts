/**
 * Onboarding Data Mapper
 *
 * Transforms localStorage onboarding data to API request format
 */

import type {
  OnboardingStorageData,
  ApiOnboardingCompleteRequest,
  ApiSkill,
  ApiInnovationArea,
  ApiCollaborationInterest,
} from '@/lib/types';
import { referenceDataApi } from '@/lib/api';

/**
 * Maps onboarding localStorage data to API request format
 * @param onboardingData Data from localStorage
 * @returns API request payload
 */
export function mapOnboardingDataToApiRequest(
  onboardingData: OnboardingStorageData,
): ApiOnboardingCompleteRequest {
  const {
    personalInformation,
    expertiseInterest,
    collaboration,
    privacySettings,
  } = onboardingData;

  const request: ApiOnboardingCompleteRequest = {
    markCompleted: true,
  };

  // Map personal info from personal information step
  if (personalInformation) {
    request.personalInfo = {
      firstName: personalInformation.firstName,
      lastName: personalInformation.lastName,
      ...(personalInformation.displayName && {
        displayName: personalInformation.displayName,
      }),
      ...(personalInformation.mobile && { mobile: personalInformation.mobile }),
      ...(personalInformation.bio && { bio: personalInformation.bio }),
      languagesSpoken: personalInformation.languagesSpoken,
    };

    // Handle avatar if present
    if (personalInformation.avatar) {
      // Note: Avatar upload should be handled separately via /api/profile/avatar
      // This is a placeholder for avatar URL handling
    }

    // Map education data if present
    if (
      personalInformation.education &&
      personalInformation.education.length > 0
    ) {
      request.education = personalInformation.education.map((edu) => ({
        degree: edu.degree,
        institution: edu.institution,
        startDate: edu.startDate,
        endDate: edu.endDate,
        description: edu.description,
      }));
    }

    // Map employment data if present
    if (
      personalInformation.employment &&
      personalInformation.employment.length > 0
    ) {
      request.employment = personalInformation.employment.map((emp) => ({
        company: emp.company,
        jobTitle: emp.jobTitle,
        location: emp.location,
        primaryIndustrySector: emp.primaryIndustrySector,
        startDate: emp.startDate,
        endDate: emp.endDate,
        description: emp.description,
        isCurrent: emp.isCurrent,
      }));
    }

    // Map social links if present (convert empty strings to undefined)
    if (personalInformation.socialLinks) {
      const socialLinks = personalInformation.socialLinks;
      request.socialLinks = {
        linkedinUrl: socialLinks.linkedinUrl || undefined,
        githubUrl: socialLinks.githubUrl || undefined,
        twitterUrl: socialLinks.twitterUrl || undefined,
        websiteUrl: socialLinks.websiteUrl || undefined,
      };
    }
  }

  // Map expertise & interest data (skills and innovation areas)
  if (expertiseInterest) {
    // Map skills
    if (expertiseInterest.skills && expertiseInterest.skills.length > 0) {
      request.skills = expertiseInterest.skills.map((skill) => ({
        skillName: skill.skillName,
        type: skill.type,
      }));
    }

    // Map innovation area IDs
    if (
      expertiseInterest.innovationAreaIds &&
      expertiseInterest.innovationAreaIds.length > 0
    ) {
      request.innovationAreaIds = expertiseInterest.innovationAreaIds;
    }
  }

  // Map collaboration data (new 4-step structure)
  if (collaboration) {
    // Map collaboration goals with goal descriptors
    if (
      collaboration.collaborationGoals &&
      collaboration.collaborationGoals.length > 0
    ) {
      request.collaborationInterests = collaboration.collaborationGoals.map(
        (goal) => ({
          collaborationInterestId: goal.interestId,
          goalDescriptor: goal.goalDescriptor,
        }),
      );
    }

    // Map industry focus
    if (collaboration.industryFocus && collaboration.industryFocus.length > 0) {
      request.industryFocus = collaboration.industryFocus;
    }

    // Map geographic preferences
    if (
      collaboration.geographicPreferences &&
      collaboration.geographicPreferences.length > 0
    ) {
      request.geographicPreferences = collaboration.geographicPreferences;
    }
  }

  // Map privacy settings
  if (privacySettings) {
    request.privacySettings = {
      profileVisibility: privacySettings.profileVisibility,
      showInSearch: privacySettings.showInSearch,
      appearInSuggestions: privacySettings.appearInSuggestions,
      messagingOptions: privacySettings.messagingOptions,
      newsletter: privacySettings.newsletter,
      recommendedMatches: privacySettings.recommendedMatches,
      industryAlert: privacySettings.industryAlert,
      marketingEmails: privacySettings.marketingEmails,
    };
  }

  return request;
}

/**
 * Validates that required onboarding data is present
 * @param onboardingData Data to validate
 * @returns Array of validation errors (empty if valid)
 */
export function validateOnboardingData(
  onboardingData: OnboardingStorageData,
): string[] {
  const errors: string[] = [];

  // Check if all required steps are completed (collaboration is optional)
  const requiredSteps = [
    'personalInformation',
    'expertiseInterest',
    'privacySettings',
  ] as const;
  for (const step of requiredSteps) {
    if (!onboardingData[step]) {
      errors.push(`Missing ${step} data`);
    }
  }

  // Validate personal information data
  if (onboardingData.personalInformation) {
    const profile = onboardingData.personalInformation;
    if (!profile.firstName) errors.push('First name is required');
    if (!profile.lastName) errors.push('Last name is required');
    // displayName is optional - will fallback to firstName + lastName
    if (!profile.languagesSpoken || profile.languagesSpoken.length === 0) {
      errors.push('At least one language is required');
    }
  }

  // Validate expertise & interest data (optional step)
  if (onboardingData.expertiseInterest) {
    // All fields in expertise & interest are optional - no required validation needed
    // This step can be skipped entirely or completed later
  }

  // Validate privacy settings data
  if (onboardingData.privacySettings) {
    const privacy = onboardingData.privacySettings;
    if (!privacy.profileVisibility)
      errors.push('Profile visibility is required');
    if (!privacy.messagingOptions)
      errors.push('Messaging options are required');
    if (privacy.showInSearch === undefined)
      errors.push('Search visibility setting is required');
    if (privacy.appearInSuggestions === undefined)
      errors.push('Suggestions setting is required');
    if (privacy.newsletter === undefined)
      errors.push('Newsletter preference is required');
    if (privacy.recommendedMatches === undefined)
      errors.push('Recommended matches preference is required');
    if (privacy.industryAlert === undefined)
      errors.push('Industry alert preference is required');
    if (privacy.marketingEmails === undefined)
      errors.push('Marketing emails preference is required');
  }

  return errors;
}

/**
 * Reference data cache to avoid multiple API calls
 */
const referenceDataCache = {
  skills: null as ApiSkill[] | null,
  innovationAreas: null as ApiInnovationArea[] | null,
  collaborationInterests: null as ApiCollaborationInterest[] | null,
};

/**
 * Fetches all reference data from API and caches it
 * @returns Promise resolving to reference data
 */
export async function fetchReferenceData() {
  try {
    // Use cached data if available
    if (
      referenceDataCache.skills &&
      referenceDataCache.innovationAreas &&
      referenceDataCache.collaborationInterests
    ) {
      return {
        skills: referenceDataCache.skills,
        innovationAreas: referenceDataCache.innovationAreas,
        collaborationInterests: referenceDataCache.collaborationInterests,
      };
    }

    // Fetch all reference data in parallel
    const [
      skillsResponse,
      innovationAreasResponse,
      collaborationInterestsResponse,
    ] = await Promise.all([
      referenceDataApi.getAllSkills(),
      referenceDataApi.getAllInnovationAreas(),
      referenceDataApi.getAllCollaborationInterests(),
    ]);

    // Extract data from API responses
    const skills = skillsResponse.data || [];
    const innovationAreas = innovationAreasResponse.data || [];
    const collaborationInterests = collaborationInterestsResponse.data || [];

    // Cache the data
    referenceDataCache.skills = skills;
    referenceDataCache.innovationAreas = innovationAreas;
    referenceDataCache.collaborationInterests = collaborationInterests;

    return {
      skills,
      innovationAreas,
      collaborationInterests,
    };
  } catch (error) {
    console.error('Failed to fetch reference data:', error);
    throw new Error('Failed to load reference data. Please try again.');
  }
}

/**
 * Maps skill names to skill IDs
 * @param skillNames Array of skill names
 * @param availableSkills Array of available skills from API
 * @returns Array of mapped skills with IDs
 */
export function mapSkillNamesToIds(
  skillNames: string[],
  availableSkills: ApiSkill[],
): Array<{ skillId: string; skillName: string; type: 'known' | 'needed' }> {
  const mappedSkills: Array<{
    skillId: string;
    skillName: string;
    type: 'known' | 'needed';
  }> = [];
  const unmatchedSkills: string[] = [];

  for (const skillName of skillNames) {
    const matchingSkill = availableSkills.find(
      (skill) => skill.name.toLowerCase() === skillName.toLowerCase(),
    );

    if (matchingSkill) {
      mappedSkills.push({
        skillId: matchingSkill.id,
        skillName: matchingSkill.name,
        type: 'known', // Default to known, will be updated based on actual data
      });
    } else {
      unmatchedSkills.push(skillName);
    }
  }

  if (unmatchedSkills.length > 0) {
    console.warn('Unmatched skills:', unmatchedSkills);
    // Could optionally throw an error or handle gracefully
  }

  return mappedSkills;
}

/**
 * Maps names to IDs for collaboration interests
 * @param names Array of collaboration interest names
 * @param availableInterests Array of available collaboration interests from API
 * @returns Array of matching IDs
 */
export function mapCollaborationInterestNamesToIds(
  names: string[],
  availableInterests: ApiCollaborationInterest[],
): string[] {
  const matchedIds: string[] = [];
  const unmatchedNames: string[] = [];

  for (const name of names) {
    const matchingInterest = availableInterests.find(
      (interest) => interest.name.toLowerCase() === name.toLowerCase(),
    );

    if (matchingInterest) {
      matchedIds.push(matchingInterest.id);
    } else {
      unmatchedNames.push(name);
    }
  }

  if (unmatchedNames.length > 0) {
    console.warn('Unmatched collaboration interests:', unmatchedNames);
  }

  return matchedIds;
}

/**
 * Enhanced mapper that fetches reference data and converts names to IDs
 * @param onboardingData Data from localStorage
 * @returns API request payload with proper ID mapping
 */
export async function mapOnboardingDataToApiRequestWithIds(
  onboardingData: OnboardingStorageData,
): Promise<ApiOnboardingCompleteRequest> {
  // Fetch reference data first
  const referenceData = await fetchReferenceData();

  // Get the basic mapping
  const request = mapOnboardingDataToApiRequest(onboardingData);

  // Enhanced mapping with ID resolution for expertise & interest data
  if (onboardingData.expertiseInterest) {
    const expertiseInterest = onboardingData.expertiseInterest;

    // Map skills with proper ID mapping
    if (expertiseInterest.skills && expertiseInterest.skills.length > 0) {
      const skillNames = expertiseInterest.skills.map(
        (skill) => skill.skillName,
      );
      const mappedSkills = mapSkillNamesToIds(skillNames, referenceData.skills);

      // Update with original skill types from localStorage
      request.skills = expertiseInterest.skills.map((originalSkill) => {
        const mapped = mappedSkills.find(
          (ms) => ms.skillName === originalSkill.skillName,
        );
        return mapped
          ? {
              skillName: mapped.skillName,
              type: originalSkill.type, // Use original type from localStorage
            }
          : {
              skillName: originalSkill.skillName,
              type: originalSkill.type,
            };
      });
    }
  }

  // Enhanced mapping for collaboration data (new 4-step structure)
  if (onboardingData.collaboration) {
    const collaboration = onboardingData.collaboration;

    // Collaboration goals already contain interestIds and goalDescriptors from the form
    // No additional mapping needed since IDs are already resolved in the form
    if (
      collaboration.collaborationGoals &&
      collaboration.collaborationGoals.length > 0
    ) {
      request.collaborationInterests = collaboration.collaborationGoals.map(
        (goal) => ({
          collaborationInterestId: goal.interestId,
          goalDescriptor: goal.goalDescriptor,
        }),
      );
    }
  }

  return request;
}

/**
 * Creates a progress tracker for onboarding completion steps
 * @returns Array of progress steps
 */
export function createOnboardingProgressSteps() {
  return [
    { step: 'validate', message: 'Validating your information', progress: 25 },
    { step: 'process', message: 'Processing data', progress: 50 },
    { step: 'submit', message: 'Submitting to server', progress: 75 },
    { step: 'finalize', message: 'Finalizing your setup', progress: 100 },
  ];
}
