import { API_BASE_URL, apiRequest } from './client';

/**
 * Development-only helpers. Use `createDevApi()` to avoid including these
 * handlers in production bundles when they are not referenced.
 */
export const createDevApi = () => ({
  getVerificationToken: async (email: string) =>
    apiRequest(
      `${API_BASE_URL}/api/dev/verification/${encodeURIComponent(email)}`,
    ),

  getAllVerificationTokens: async () =>
    apiRequest(`${API_BASE_URL}/api/dev/verifications`),
});

export const devApi = createDevApi();
