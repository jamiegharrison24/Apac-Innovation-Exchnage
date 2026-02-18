import type {
  LoginResponse,
  RegisterResponse,
  VerifyEmailResponse,
  GoogleLoginResponse,
  ApiUserStatusResponse,
} from '@/lib/types';
import { API_BASE_URL, apiRequest } from './client';

/**
 * Authentication API
 */
export const authApi = {
  register: async (
    email: string,
    password: string,
  ): Promise<RegisterResponse> =>
    apiRequest<RegisterResponse>(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  login: async (email: string, password: string): Promise<LoginResponse> =>
    apiRequest<LoginResponse>(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  googleVerifyToken: async (idToken: string): Promise<GoogleLoginResponse> =>
    apiRequest<GoogleLoginResponse>(`${API_BASE_URL}/api/auth/google`, {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),

  verifyEmail: async (
    token: string,
    dev?: boolean,
  ): Promise<VerifyEmailResponse> => {
    const devParam = dev ? '&dev=true' : '';
    return apiRequest<VerifyEmailResponse>(
      `${API_BASE_URL}/api/auth/verify-email?token=${token}${devParam}`,
    );
  },

  getUserStatus: async (token: string): Promise<ApiUserStatusResponse> =>
    apiRequest<ApiUserStatusResponse>(`${API_BASE_URL}/api/auth/user/status`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
};
