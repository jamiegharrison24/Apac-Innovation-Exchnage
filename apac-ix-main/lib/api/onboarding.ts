import type {
  ApiOnboardingCompleteRequest,
  ApiOnboardingCompleteResponse,
  ApiResponse,
} from '@/lib/types';
import { API_BASE_URL, apiRequest } from './client';

/**
 * Onboarding API
 */
export const onboardingApi = {
  completeOnboarding: async (
    token: string,
    data: ApiOnboardingCompleteRequest,
  ): Promise<ApiResponse<ApiOnboardingCompleteResponse>> =>
    apiRequest<ApiResponse<ApiOnboardingCompleteResponse>>(
      `${API_BASE_URL}/api/onboarding/complete`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    ),
};
