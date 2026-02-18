import type {
  ApiResponse,
  ApiUserProfile,
  ApiPersonalInfoRequest,
  ApiSocialLinks,
  ApiSocialLinksRequest,
  ApiEmployment,
  ApiEmploymentRequest,
  ApiEducation,
  ApiEducationRequest,
  ApiCertification,
  ApiCertificationRequest,
  ApiUserSkill,
  ApiSkillRequest,
  ApiInnovationAreasRequest,
  ApiUserInnovationArea,
  ApiCollaborationInterestsRequest,
  ApiUserCollaborationInterest,
  ApiAvailabilityRequest,
  ApiAvailability,
  ApiPrivacySettings,
  ApiPrivacySettingsRequest,
} from '@/lib/types';
import type {
  PublicProfileResponse,
  SimilarProfilesResponse,
  SkillExchangeResponse,
  DiscoverProfilesResponse,
} from '@/lib/types/profile';
import { API_BASE_URL, apiRequest, getAuthToken } from './client';

/**
 * Profile API
 */
export const profileApi = {
  getCurrentUserProfile: async (
    token: string,
  ): Promise<ApiResponse<ApiUserProfile>> =>
    apiRequest<ApiResponse<ApiUserProfile>>(`${API_BASE_URL}/api/profile/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  updatePersonalInfo: async (
    token: string,
    data: ApiPersonalInfoRequest,
  ): Promise<ApiResponse<ApiUserProfile>> =>
    apiRequest<ApiResponse<ApiUserProfile>>(
      `${API_BASE_URL}/api/profile/personal-info`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  updateSocialLinks: async (
    token: string,
    data: ApiSocialLinksRequest,
  ): Promise<ApiResponse<ApiSocialLinks>> =>
    apiRequest<ApiResponse<ApiSocialLinks>>(
      `${API_BASE_URL}/api/profile/social-links`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  addEmployment: async (
    token: string,
    data: ApiEmploymentRequest,
  ): Promise<ApiResponse<ApiEmployment>> =>
    apiRequest<ApiResponse<ApiEmployment>>(
      `${API_BASE_URL}/api/profile/employment`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  updateEmployment: async (
    token: string,
    id: string,
    data: ApiEmploymentRequest,
  ): Promise<ApiResponse<ApiEmployment>> =>
    apiRequest<ApiResponse<ApiEmployment>>(
      `${API_BASE_URL}/api/profile/employment/${id}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  deleteEmployment: async (token: string, id: string): Promise<ApiResponse> =>
    apiRequest<ApiResponse>(`${API_BASE_URL}/api/profile/employment/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  addEducation: async (
    token: string,
    data: ApiEducationRequest,
  ): Promise<ApiResponse<ApiEducation>> =>
    apiRequest<ApiResponse<ApiEducation>>(
      `${API_BASE_URL}/api/profile/education`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  updateEducation: async (
    token: string,
    id: string,
    data: ApiEducationRequest,
  ): Promise<ApiResponse<ApiEducation>> =>
    apiRequest<ApiResponse<ApiEducation>>(
      `${API_BASE_URL}/api/profile/education/${id}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  deleteEducation: async (token: string, id: string): Promise<ApiResponse> =>
    apiRequest<ApiResponse>(`${API_BASE_URL}/api/profile/education/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  addCertification: async (
    token: string,
    data: ApiCertificationRequest,
  ): Promise<ApiResponse<ApiCertification>> =>
    apiRequest<ApiResponse<ApiCertification>>(
      `${API_BASE_URL}/api/profile/certifications`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  updateCertification: async (
    token: string,
    id: string,
    data: ApiCertificationRequest,
  ): Promise<ApiResponse<ApiCertification>> =>
    apiRequest<ApiResponse<ApiCertification>>(
      `${API_BASE_URL}/api/profile/certifications/${id}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  deleteCertification: async (
    token: string,
    id: string,
  ): Promise<ApiResponse> =>
    apiRequest<ApiResponse>(
      `${API_BASE_URL}/api/profile/certifications/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    ),

  getSkills: async (token: string): Promise<ApiResponse<ApiUserSkill[]>> =>
    apiRequest<ApiResponse<ApiUserSkill[]>>(
      `${API_BASE_URL}/api/profile/skills`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    ),

  addSkill: async (
    token: string,
    data: ApiSkillRequest,
  ): Promise<ApiResponse<ApiUserSkill>> =>
    apiRequest<ApiResponse<ApiUserSkill>>(
      `${API_BASE_URL}/api/profile/skills`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  updateSkill: async (
    token: string,
    id: string,
    data: { type: 'known' | 'needed' },
  ): Promise<ApiResponse<ApiUserSkill>> =>
    apiRequest<ApiResponse<ApiUserSkill>>(
      `${API_BASE_URL}/api/profile/skills/${id}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  deleteSkill: async (token: string, id: string): Promise<ApiResponse> =>
    apiRequest<ApiResponse>(`${API_BASE_URL}/api/profile/skills/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  getInnovationAreas: async (
    token: string,
  ): Promise<ApiResponse<ApiUserInnovationArea[]>> =>
    apiRequest<ApiResponse<ApiUserInnovationArea[]>>(
      `${API_BASE_URL}/api/profile/innovation-areas`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    ),

  updateInnovationAreas: async (
    token: string,
    data: ApiInnovationAreasRequest,
  ): Promise<ApiResponse<ApiUserInnovationArea[]>> =>
    apiRequest<ApiResponse<ApiUserInnovationArea[]>>(
      `${API_BASE_URL}/api/profile/innovation-areas`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  getCollaborationInterests: async (
    token: string,
  ): Promise<ApiResponse<ApiUserCollaborationInterest[]>> =>
    apiRequest<ApiResponse<ApiUserCollaborationInterest[]>>(
      `${API_BASE_URL}/api/profile/collaboration-interests`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    ),

  updateCollaborationInterests: async (
    token: string,
    data: ApiCollaborationInterestsRequest,
  ): Promise<ApiResponse<ApiUserCollaborationInterest[]>> =>
    apiRequest<ApiResponse<ApiUserCollaborationInterest[]>>(
      `${API_BASE_URL}/api/profile/collaboration-interests`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  updateCollaborationTargeting: async (
    token: string,
    data: {
      industryFocus?: string[];
      geographicPreferences?: string[];
    },
  ): Promise<
    ApiResponse<{
      industryFocus: string[];
      geographicPreferences: string[];
    }>
  > =>
    apiRequest<
      ApiResponse<{
        industryFocus: string[];
        geographicPreferences: string[];
      }>
    >(`${API_BASE_URL}/api/profile/collaboration-targeting`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }),

  updateAvailability: async (
    token: string,
    data: ApiAvailabilityRequest,
  ): Promise<ApiResponse<ApiAvailability>> =>
    apiRequest<ApiResponse<ApiAvailability>>(
      `${API_BASE_URL}/api/profile/availability`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  getAvailability: async (
    token: string,
  ): Promise<ApiResponse<ApiAvailability>> =>
    apiRequest<ApiResponse<ApiAvailability>>(
      `${API_BASE_URL}/api/profile/availability`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    ),

  updatePrivacySettings: async (
    token: string,
    data: ApiPrivacySettingsRequest,
  ): Promise<ApiResponse<ApiPrivacySettings>> =>
    apiRequest<ApiResponse<ApiPrivacySettings>>(
      `${API_BASE_URL}/api/profile/privacy-settings`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),

  getPublicProfile: async (userId: string): Promise<PublicProfileResponse> => {
    const token = getAuthToken();
    const headers: HeadersInit = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return apiRequest<PublicProfileResponse>(
      `${API_BASE_URL}/api/profile/${userId}`,
      { headers },
    );
  },

  getSimilarProfiles: async (
    userId: string,
    params?: {
      limit?: number;
      page?: number;
    },
  ): Promise<SimilarProfilesResponse> => {
    const token = getAuthToken();
    const headers: HeadersInit = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.page) searchParams.set('page', params.page.toString());

    const queryString = searchParams.toString();
    const url = queryString
      ? `${API_BASE_URL}/api/profile/${userId}/similar?${queryString}`
      : `${API_BASE_URL}/api/profile/${userId}/similar`;

    return apiRequest<SimilarProfilesResponse>(url, { headers });
  },

  getSkillExchangeMatches: async (
    userId: string,
    params?: {
      limit?: number;
      page?: number;
    },
  ): Promise<SkillExchangeResponse> => {
    const token = getAuthToken();
    const headers: HeadersInit = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.page) searchParams.set('page', params.page.toString());

    const queryString = searchParams.toString();
    const url = queryString
      ? `${API_BASE_URL}/api/profile/${userId}/skill-exchange?${queryString}`
      : `${API_BASE_URL}/api/profile/${userId}/skill-exchange`;

    return apiRequest<SkillExchangeResponse>(url, { headers });
  },

  searchProfiles: async (params: {
    knownSkills?: string;
    neededSkills?: string;
    sort?: 'asc' | 'desc';
    limit?: number;
    page?: number;
  }): Promise<ApiResponse<ApiUserProfile[]>> => {
    const searchParams = new URLSearchParams();

    if (params.knownSkills) searchParams.set('knownSkills', params.knownSkills);
    if (params.neededSkills)
      searchParams.set('neededSkills', params.neededSkills);
    if (params.sort) searchParams.set('sort', params.sort);
    if (params.limit) searchParams.set('limit', params.limit.toString());
    if (params.page) searchParams.set('page', params.page.toString());

    return apiRequest<ApiResponse<ApiUserProfile[]>>(
      `${API_BASE_URL}/api/profile/search/skills?${searchParams.toString()}`,
    );
  },

  getDiscoverProfiles: async (
    params: {
      sortBy?: 'recent' | 'alphabetical' | 'recommended' | 'skill-exchange';
      userId?: string;
      limit?: number;
      page?: number;
      search?: string;
      availability?: string[];
      geographies?: string[];
      languages?: string[];
      industries?: string[];
      knownSkills?: string[];
      neededSkills?: string[];
    } = {},
  ): Promise<DiscoverProfilesResponse> => {
    const searchParams = new URLSearchParams();

    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.userId) searchParams.set('userId', params.userId);
    if (params.limit) searchParams.set('limit', params.limit.toString());
    if (params.page) searchParams.set('page', params.page.toString());

    if (params.search) searchParams.set('search', params.search);
    if (params.availability && params.availability.length > 0) {
      searchParams.set('availability', params.availability.join(','));
    }
    if (params.geographies && params.geographies.length > 0) {
      searchParams.set('geographies', params.geographies.join(','));
    }
    if (params.languages && params.languages.length > 0) {
      searchParams.set('languages', params.languages.join(','));
    }
    if (params.industries && params.industries.length > 0) {
      searchParams.set('industries', params.industries.join(','));
    }
    if (params.knownSkills && params.knownSkills.length > 0) {
      searchParams.set('knownSkills', params.knownSkills.join(','));
    }
    if (params.neededSkills && params.neededSkills.length > 0) {
      searchParams.set('neededSkills', params.neededSkills.join(','));
    }

    const queryString = searchParams.toString();
    const url = queryString
      ? `${API_BASE_URL}/api/profile/discover?${queryString}`
      : `${API_BASE_URL}/api/profile/discover`;

    const token = getAuthToken();
    const headers: HeadersInit = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return apiRequest<DiscoverProfilesResponse>(url, { headers });
  },
};
