import type {
  ApiResponse,
  ApiSkillsAllResponse,
  ApiInnovationAreasAllResponse,
  ApiCollaborationInterestsAllResponse,
} from '@/lib/types';
import { API_BASE_URL, apiRequest } from './client';

/**
 * Reference Data API (public endpoints)
 */
export const referenceDataApi = {
  getAllSkills: async (): Promise<ApiSkillsAllResponse> =>
    apiRequest<ApiSkillsAllResponse>(`${API_BASE_URL}/api/profile/skills/all`),

  getAllInnovationAreas: async (): Promise<ApiInnovationAreasAllResponse> =>
    apiRequest<ApiInnovationAreasAllResponse>(
      `${API_BASE_URL}/api/profile/innovation-areas/all`,
    ),

  getAllCollaborationInterests:
    async (): Promise<ApiCollaborationInterestsAllResponse> =>
      apiRequest<ApiCollaborationInterestsAllResponse>(
        `${API_BASE_URL}/api/profile/collaboration-interests/all`,
      ),

  getAllReferenceData: async (): Promise<
    ApiResponse<{
      industries: string[];
      regions: string[];
      languages: string[];
      employmentIndustries: string[];
    }>
  > =>
    apiRequest<
      ApiResponse<{
        industries: string[];
        regions: string[];
        languages: string[];
        employmentIndustries: string[];
      }>
    >(`${API_BASE_URL}/api/reference-data/all`),

  getIndustries: async (): Promise<ApiResponse<string[]>> =>
    apiRequest<ApiResponse<string[]>>(
      `${API_BASE_URL}/api/reference-data/industries`,
    ),

  getRegions: async (): Promise<ApiResponse<string[]>> =>
    apiRequest<ApiResponse<string[]>>(
      `${API_BASE_URL}/api/reference-data/regions`,
    ),

  getLanguages: async (): Promise<ApiResponse<string[]>> =>
    apiRequest<ApiResponse<string[]>>(
      `${API_BASE_URL}/api/reference-data/languages`,
    ),

  getEmploymentIndustries: async (): Promise<ApiResponse<string[]>> =>
    apiRequest<ApiResponse<string[]>>(
      `${API_BASE_URL}/api/reference-data/employment-industries`,
    ),
};
