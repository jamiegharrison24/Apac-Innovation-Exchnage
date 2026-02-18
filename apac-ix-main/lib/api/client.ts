/**
 * Shared API client helpers
 *
 * Centralises base URL resolution, auth-token lookup, and the fetch wrapper
 * so domain-specific API modules can stay lean.
 */

const DEFAULT_LOCAL_API = 'http://localhost:3001';

/**
 * Resolve the backend base URL for the current runtime environment.
 */
export const getApiBaseUrl = (): string | undefined => {
  switch (process.env.NODE_ENV) {
    case 'development':
      return process.env.NEXT_PUBLIC_LOCAL_BACKEND_API || DEFAULT_LOCAL_API;
    case 'production':
      return process.env.NEXT_PUBLIC_BACKEND_API;
    case 'test':
      return DEFAULT_LOCAL_API;
    default:
      return process.env.NEXT_PUBLIC_PRODUCTION_API_URL;
  }
};

/**
 * Statically capture the resolved backend URL.
 */
export const API_BASE_URL = getApiBaseUrl();

/**
 * Read the auth token from cookies (browser context only).
 */
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;

  const cookies = document.cookie.split(';');
  const authCookie = cookies.find((cookie) =>
    cookie.trim().startsWith('auth_token='),
  );

  if (!authCookie) return null;

  return authCookie.split('=')[1];
};

/**
 * Narrow helper used by some API modules to distinguish `{ data: T }` payloads.
 */
export const isRecord = (
  value: unknown,
): value is Record<PropertyKey, unknown> =>
  typeof value === 'object' && value !== null;

export const hasDataProp = (value: unknown): value is { data: unknown } =>
  isRecord(value) && Object.prototype.hasOwnProperty.call(value, 'data');

/**
 * Core fetch wrapper with consistent error handling and timeout behaviour.
 */
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30_000);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(
        `API request failed: ${response.status} ${response.statusText}. ${errorText}`,
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - please check your connection');
      }
      if (error.message.includes('Failed to fetch')) {
        throw new Error(
          'Network error - please check your connection and try again',
        );
      }
      throw error;
    }

    throw new Error('An unexpected error occurred');
  }
}
