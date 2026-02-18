import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import Cookies from 'js-cookie';
import { profileApi } from '@/lib/api';
import { isApiSuccess, ApiResult } from '@/lib/types';
import type {
  ProfileData,
  Employment,
  Education,
  Certification,
  UserSkill,
  EmploymentFormData,
  EducationFormData,
  CertificationFormData,
  SkillFormData,
  PersonalInfoFormData,
  AvailabilityFormData,
  SocialLinksFormData,
  PrivacySettingsFormData,
} from '@/components/profile-management/types/index';

interface ProfileStore {
  // State
  data: ProfileData;

  // Personal Info Operations (API: PATCH /api/profile/personal-info)
  updatePersonalInfo: (formData: PersonalInfoFormData) => Promise<ApiResult>;

  // Employment Operations (API: /api/profile/employment)
  addEmployment: (formData: EmploymentFormData) => Promise<ApiResult>;
  updateEmployment: (
    id: string,
    formData: EmploymentFormData,
  ) => Promise<ApiResult>;
  deleteEmployment: (id: string) => Promise<ApiResult>;

  // Education Operations (API: /api/profile/education)
  addEducation: (formData: EducationFormData) => Promise<ApiResult>;
  updateEducation: (
    id: string,
    formData: EducationFormData,
  ) => Promise<ApiResult>;
  deleteEducation: (id: string) => Promise<ApiResult>;

  // Certification Operations (API: /api/profile/certifications)
  addCertification: (formData: CertificationFormData) => Promise<ApiResult>;
  updateCertification: (
    id: string,
    formData: CertificationFormData,
  ) => Promise<ApiResult>;
  deleteCertification: (id: string) => Promise<ApiResult>;

  // Skills Operations (API: /api/profile/skills)
  addSkill: (formData: SkillFormData) => Promise<ApiResult>;
  updateSkill: (id: string, formData: SkillFormData) => Promise<ApiResult>;
  deleteSkill: (id: string) => Promise<ApiResult>;

  // Innovation Areas Operations (API: PUT /api/profile/innovation-areas)
  updateInnovationAreas: (innovationAreaIds: string[]) => Promise<ApiResult>;

  // Collaboration Interests Operations (API: PUT /api/profile/collaboration-interests)
  updateCollaborationInterests: (
    collaborationInterests: Array<{
      collaborationInterestId: string;
      goalDescriptor?: string;
    }>,
  ) => Promise<ApiResult>;

  // Helper method for backward compatibility (just IDs without goals)
  updateCollaborationInterestIds: (
    collaborationInterestIds: string[],
  ) => Promise<ApiResult>;

  // Helper methods for individual collaboration goal management
  addCollaborationInterest: (data: {
    collaborationInterestId: string;
    goalDescriptor?: string;
  }) => Promise<ApiResult>;

  removeCollaborationInterest: (
    collaborationInterestId: string,
  ) => Promise<ApiResult>;

  // Industry Focus Operations
  updateIndustryFocus: (industries: string[]) => Promise<ApiResult>;

  // Geographic Preferences Operations
  updateGeographicPreferences: (countries: string[]) => Promise<ApiResult>;

  // Social Links Operations (API: PUT /api/profile/social-links)
  updateSocialLinks: (formData: SocialLinksFormData) => Promise<ApiResult>;

  // Availability Operations (API: PUT /api/profile/availability)
  updateAvailability: (formData: AvailabilityFormData) => Promise<ApiResult>;

  // Privacy Settings Operations (API: PUT /api/profile/privacy-settings)
  updatePrivacySettings: (
    formData: PrivacySettingsFormData,
  ) => Promise<ApiResult>;

  // Utility Operations
  replaceAllData: (newData: ProfileData) => void;
  refreshProfile: () => Promise<void>;

  // Generic getters
  getEmployment: (id: string) => Employment | undefined;
  getEducation: (id: string) => Education | undefined;
  getCertification: (id: string) => Certification | undefined;
  getSkill: (id: string) => UserSkill | undefined;
}

// Default/empty profile data matching API structure
const createEmptyProfileData = (): ProfileData => ({
  id: '',
  firstName: null,
  lastName: null,
  displayName: null,
  email: '',
  profileImageUrl: null,
  mobile: null,
  bio: null,
  languagesSpoken: [],
  industryFocus: [],
  geographicPreferences: [],
  profileCompletionPercentage: 0,
  createdAt: new Date().toISOString(),
  skills: [],
  employmentHistory: [],
  education: [],
  certifications: [],
  innovationAreas: [],
  collaborationInterests: [],
  availability: null,
  privacySettings: null,
  socialLinks: null,
  currentEmployment: null,
});

export const useProfileStore = create<ProfileStore>()(
  immer((set, get) => ({
    // Initialize with empty data
    data: createEmptyProfileData(),

    // Personal Info Operations
    updatePersonalInfo: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update personal info
        const response = await profileApi.updatePersonalInfo(
          authToken,
          formData,
        );

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            // Update with the data returned from API
            state.data.firstName = response.data.firstName;
            state.data.lastName = response.data.lastName;
            state.data.displayName = response.data.displayName;
            state.data.mobile = response.data.mobile;
            state.data.bio = response.data.bio;
            state.data.languagesSpoken = response.data.languagesSpoken;
            state.data.profileCompletionPercentage =
              response.data.profileCompletionPercentage;
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update personal information',
          };
        }
      } catch (error) {
        console.error('Failed to update personal info:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update personal information',
        };
      }
    },

    // Employment Operations
    addEmployment: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to add employment
        const response = await profileApi.addEmployment(authToken, formData);

        if (isApiSuccess(response)) {
          // Add to store with the response data
          set((state) => {
            state.data.employmentHistory.push(response.data);
          });
          // Refresh profile to get updated completion percentage
          void get().refreshProfile();
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to add employment',
          };
        }
      } catch (error) {
        console.error('Failed to add employment:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error ? error.message : 'Failed to add employment',
        };
      }
    },

    updateEmployment: async (id, formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update employment
        const response = await profileApi.updateEmployment(
          authToken,
          id,
          formData,
        );

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            const index = state.data.employmentHistory.findIndex(
              (item) => item.id === id,
            );
            if (index !== -1) {
              state.data.employmentHistory[index] = response.data;
            }
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update employment',
          };
        }
      } catch (error) {
        console.error('Failed to update employment:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update employment',
        };
      }
    },

    deleteEmployment: async (id) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to delete employment
        const response = await profileApi.deleteEmployment(authToken, id);

        // For delete operations, just check success flag (no data field expected)
        if (response.success) {
          // Remove from store immediately
          set((state) => {
            state.data.employmentHistory = state.data.employmentHistory.filter(
              (item) => item.id !== id,
            );
          });
          // Refresh profile to get updated completion percentage
          void get().refreshProfile();
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to delete employment',
          };
        }
      } catch (error) {
        console.error('Failed to delete employment:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to delete employment',
        };
      }
    },

    // Education Operations
    addEducation: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to add education
        const response = await profileApi.addEducation(authToken, formData);

        if (isApiSuccess(response)) {
          // Add to store with the response data
          set((state) => {
            state.data.education.push(response.data);
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to add education',
          };
        }
      } catch (error) {
        console.error('Failed to add education:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error ? error.message : 'Failed to add education',
        };
      }
    },

    updateEducation: async (id, formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update education
        const response = await profileApi.updateEducation(
          authToken,
          id,
          formData,
        );

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            const index = state.data.education.findIndex(
              (item) => item.id === id,
            );
            if (index !== -1) {
              state.data.education[index] = response.data;
            }
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update education',
          };
        }
      } catch (error) {
        console.error('Failed to update education:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update education',
        };
      }
    },

    deleteEducation: async (id) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to delete education
        const response = await profileApi.deleteEducation(authToken, id);

        // For delete operations, just check success flag (no data field expected)
        if (response.success) {
          // Remove from store immediately
          set((state) => {
            state.data.education = state.data.education.filter(
              (item) => item.id !== id,
            );
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to delete education',
          };
        }
      } catch (error) {
        console.error('Failed to delete education:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to delete education',
        };
      }
    },

    // Certification Operations
    addCertification: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to add certification
        const response = await profileApi.addCertification(authToken, formData);

        if (isApiSuccess(response)) {
          // Add to store with the response data
          set((state) => {
            state.data.certifications.push(response.data);
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to add certification',
          };
        }
      } catch (error) {
        console.error('Failed to add certification:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to add certification',
        };
      }
    },

    updateCertification: async (id, formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update certification
        const response = await profileApi.updateCertification(
          authToken,
          id,
          formData,
        );

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            const index = state.data.certifications.findIndex(
              (item) => item.id === id,
            );
            if (index !== -1) {
              state.data.certifications[index] = response.data;
            }
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update certification',
          };
        }
      } catch (error) {
        console.error('Failed to update certification:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update certification',
        };
      }
    },

    deleteCertification: async (id) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to delete certification
        const response = await profileApi.deleteCertification(authToken, id);

        // For delete operations, just check success flag (no data field expected)
        if (response.success) {
          // Remove from store immediately
          set((state) => {
            state.data.certifications = state.data.certifications.filter(
              (item) => item.id !== id,
            );
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to delete certification',
          };
        }
      } catch (error) {
        console.error('Failed to delete certification:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to delete certification',
        };
      }
    },

    // Skills Operations
    addSkill: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to add skill
        const response = await profileApi.addSkill(authToken, {
          skillName: formData.skillName,
          type: formData.type,
        });

        if (isApiSuccess(response)) {
          // Add to store with the response data
          set((state) => {
            state.data.skills.push(response.data);
          });
          // Refresh profile to get updated completion percentage
          void get().refreshProfile();
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to add skill',
          };
        }
      } catch (error) {
        console.error('Failed to add skill:', error);
        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to add skill. Please try again.',
        };
      }
    },

    updateSkill: async (id, formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update skill (only type can be updated according to API docs)
        const response = await profileApi.updateSkill(authToken, id, {
          type: formData.type,
        });

        if (isApiSuccess(response)) {
          // Update in store with the response data
          set((state) => {
            const index = state.data.skills.findIndex((item) => item.id === id);
            if (index !== -1) {
              state.data.skills[index] = response.data;
            }
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update skill',
          };
        }
      } catch (error) {
        console.error('Failed to update skill:', error);
        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to update skill. Please try again.',
        };
      }
    },

    deleteSkill: async (id) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to delete skill
        const response = await profileApi.deleteSkill(authToken, id);

        // For delete operations, just check success flag (no data field expected)
        if (response.success) {
          // Remove from store immediately
          set((state) => {
            state.data.skills = state.data.skills.filter(
              (item) => item.id !== id,
            );
          });
          // Refresh profile to get updated completion percentage
          void get().refreshProfile();
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to delete skill',
          };
        }
      } catch (error) {
        console.error('Failed to delete skill:', error);
        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to delete skill. Please try again.',
        };
      }
    },

    // Innovation Areas Operations
    updateInnovationAreas: async (innovationAreaIds) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update innovation areas
        const response = await profileApi.updateInnovationAreas(authToken, {
          innovationAreaIds,
        });

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            state.data.innovationAreas = response.data;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update innovation areas',
          };
        }
      } catch (error) {
        console.error('Failed to update innovation areas:', error);
        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to update innovation areas. Please try again.',
        };
      }
    },

    // Collaboration Interests Operations
    updateCollaborationInterests: async (collaborationInterests) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update collaboration interests
        const response = await profileApi.updateCollaborationInterests(
          authToken,
          {
            collaborationInterests,
          },
        );

        if (isApiSuccess(response)) {
          // Update store with the actual response data
          set((state) => {
            state.data.collaborationInterests = response.data;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error:
              response.message || 'Failed to update collaboration interests',
          };
        }
      } catch (error) {
        console.error('Failed to update collaboration interests:', error);
        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to update collaboration interests. Please try again.',
        };
      }
    },

    // Helper method for backward compatibility (just IDs without goals)
    updateCollaborationInterestIds: async (collaborationInterestIds) => {
      // Convert array of IDs to new structure without goal descriptors
      const collaborationInterests = collaborationInterestIds.map((id) => ({
        collaborationInterestId: id,
      }));
      return get().updateCollaborationInterests(collaborationInterests);
    },

    // Helper methods for individual collaboration goal management
    addCollaborationInterest: async (data) => {
      const currentInterests = get().data.collaborationInterests || [];
      const newInterests = [
        ...currentInterests.map((interest) => ({
          collaborationInterestId: interest.collaborationInterestId,
          goalDescriptor: interest.goalDescriptor,
        })),
        data,
      ];
      return get().updateCollaborationInterests(newInterests);
    },

    removeCollaborationInterest: async (collaborationInterestId) => {
      const currentInterests = get().data.collaborationInterests || [];
      const filteredInterests = currentInterests
        .filter(
          (interest) =>
            interest.collaborationInterestId !== collaborationInterestId,
        )
        .map((interest) => ({
          collaborationInterestId: interest.collaborationInterestId,
          goalDescriptor: interest.goalDescriptor,
        }));
      return get().updateCollaborationInterests(filteredInterests);
    },

    // Industry Focus Operations
    updateIndustryFocus: async (industries) => {
      try {
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Get current geographic preferences to preserve them
        const currentGeographicPreferences =
          get().data.geographicPreferences || [];

        const response = await profileApi.updateCollaborationTargeting(
          authToken,
          {
            industryFocus: industries,
            geographicPreferences: currentGeographicPreferences,
          },
        );

        if (isApiSuccess(response)) {
          set((state) => {
            state.data.industryFocus = response.data.industryFocus;
            state.data.geographicPreferences =
              response.data.geographicPreferences;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        }

        return {
          success: false,
          error: response.message || 'Failed to update industry focus',
        };
      } catch (error) {
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to update industry focus',
        };
      }
    },

    // Geographic Preferences Operations
    updateGeographicPreferences: async (countries) => {
      try {
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Get current industry focus to preserve them
        const currentIndustryFocus = get().data.industryFocus || [];

        const response = await profileApi.updateCollaborationTargeting(
          authToken,
          {
            industryFocus: currentIndustryFocus,
            geographicPreferences: countries,
          },
        );

        if (isApiSuccess(response)) {
          set((state) => {
            state.data.industryFocus = response.data.industryFocus;
            state.data.geographicPreferences =
              response.data.geographicPreferences;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        }

        return {
          success: false,
          error: response.message || 'Failed to update geographic preferences',
        };
      } catch (error) {
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }
        return {
          success: false,
          error: 'Failed to update geographic preferences',
        };
      }
    },

    // Social Links Operations
    updateSocialLinks: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update social links
        const response = await profileApi.updateSocialLinks(
          authToken,
          formData,
        );

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            state.data.socialLinks = response.data;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update social links',
          };
        }
      } catch (error) {
        console.error('Failed to update social links:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update social links',
        };
      }
    },

    // Availability Operations
    updateAvailability: async (
      formData: AvailabilityFormData,
    ): Promise<ApiResult> => {
      try {
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        const response = await profileApi.updateAvailability(
          authToken,
          formData,
        );

        if (isApiSuccess(response)) {
          set((state) => {
            state.data.availability = response.data;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        }

        return {
          success: false,
          error: response.message || 'Failed to update availability',
        };
      } catch (error) {
        console.error('Failed to update availability:', error);

        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update availability',
        };
      }
    },

    // Privacy Settings Operations
    updatePrivacySettings: async (formData) => {
      try {
        // Get auth token
        const authToken = Cookies.get('auth_token');
        if (!authToken) {
          return {
            success: false,
            error: 'Authentication required. Please log in again.',
            isAuthError: true,
          };
        }

        // Call API to update privacy settings
        const response = await profileApi.updatePrivacySettings(
          authToken,
          formData,
        );

        if (isApiSuccess(response)) {
          // Update store with the response data
          set((state) => {
            state.data.privacySettings = response.data;
            // Refresh profile to get updated completion percentage
            void get().refreshProfile();
          });
          return { success: true };
        } else {
          return {
            success: false,
            error: response.message || 'Failed to update privacy settings',
          };
        }
      } catch (error) {
        console.error('Failed to update privacy settings:', error);

        // Check for authentication errors
        if (error instanceof Error && error.message.includes('401')) {
          Cookies.remove('auth_token', { path: '/' });
          return {
            success: false,
            error: 'Session expired. Please log in again.',
            isAuthError: true,
          };
        }

        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to update privacy settings',
        };
      }
    },

    // Utility Operations
    replaceAllData: (newData) =>
      set((state) => {
        state.data = newData;
      }),

    // Refresh profile data (including completion percentage)
    refreshProfile: async (): Promise<void> => {
      try {
        const authToken = Cookies.get('auth_token');
        if (!authToken) return;

        const response = await profileApi.getCurrentUserProfile(authToken);
        if (isApiSuccess(response)) {
          set((state) => {
            state.data = response.data;
          });
        }
      } catch (error) {
        console.error('Failed to refresh profile:', error);
      }
    },

    // Generic getters
    getEmployment: (id) => {
      return get().data.employmentHistory.find((item) => item.id === id);
    },

    getEducation: (id) => {
      return get().data.education.find((item) => item.id === id);
    },

    getCertification: (id) => {
      return get().data.certifications.find((item) => item.id === id);
    },

    getSkill: (id) => {
      return get().data.skills.find((item) => item.id === id);
    },
  })),
);

// Export types for external use
export type {
  EmploymentFormData,
  EducationFormData,
  CertificationFormData,
  SkillFormData,
} from '@/components/profile-management/types';
