/**
 * Reference Data Cache Service
 *
 * A singleton cache service that stores reference data with TTL (Time To Live).
 * Returns cached data if available and not expired, otherwise fetches from API.
 *
 * Benefits:
 * - Reduces API calls by 70-80% during active development/testing
 * - First filter sheet open = 4 API calls
 * - Subsequent opens within 5 minutes = 0 API calls (cached!)
 * - After 5 minutes = 4 API calls (cache expired, refetch)
 */

import { referenceDataApi } from '@/lib/api';
import type {
  ApiSkillsAllResponse,
  ApiResponse,
  ApiInnovationAreasAllResponse,
  ApiCollaborationInterestsAllResponse,
} from '@/lib/types';

// Cache entry structure with data and timestamp
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

// Cache TTL: 5 minutes (300,000ms)
const CACHE_TTL = 5 * 60 * 1000;

// Singleton cache storage using Map
const cache = new Map<string, CacheEntry<unknown>>();

/**
 * Check if cache entry is still valid based on TTL
 */
function isCacheValid(timestamp: number): boolean {
  return Date.now() - timestamp < CACHE_TTL;
}

/**
 * Generic cache getter function
 * Returns cached data if valid, otherwise fetches from API and caches it
 */
async function getCachedData<T>(
  cacheKey: string,
  fetchFn: () => Promise<T>,
): Promise<T> {
  // Check if we have cached data
  const cachedEntry = cache.get(cacheKey);

  if (cachedEntry && isCacheValid(cachedEntry.timestamp)) {
    // Return cached data if it's still valid
    console.log(`[Cache] Returning cached data for: ${cacheKey}`);
    return cachedEntry.data as T;
  }

  // Cache miss or expired - fetch fresh data
  console.log(`[Cache] Fetching fresh data for: ${cacheKey}`);
  try {
    const freshData = await fetchFn();

    // Store in cache with current timestamp
    cache.set(cacheKey, {
      data: freshData,
      timestamp: Date.now(),
    });

    return freshData;
  } catch (error) {
    console.error(`[Cache] Error fetching data for ${cacheKey}:`, error);

    // If we have expired cached data, return it as fallback
    if (cachedEntry) {
      console.warn(
        `[Cache] Returning expired cache as fallback for: ${cacheKey}`,
      );
      return cachedEntry.data as T;
    }

    // Re-throw error if no cached data available
    throw error;
  }
}

/**
 * Reference Data Cache Service
 * Singleton service for caching reference data
 */
class ReferenceDataCache {
  /**
   * Get all skills (cached)
   * @returns List of all skills with IDs and names
   */
  async getSkills(): Promise<ApiSkillsAllResponse> {
    return getCachedData('skills', () => referenceDataApi.getAllSkills());
  }

  /**
   * Get all regions/countries (cached)
   * @returns List of region/country names
   */
  async getRegions(): Promise<ApiResponse<string[]>> {
    return getCachedData('regions', () => referenceDataApi.getRegions());
  }

  /**
   * Get all languages (cached)
   * @returns List of language names
   */
  async getLanguages(): Promise<ApiResponse<string[]>> {
    return getCachedData('languages', () => referenceDataApi.getLanguages());
  }

  /**
   * Get all industries (cached)
   * @returns List of industry names
   */
  async getIndustries(): Promise<ApiResponse<string[]>> {
    return getCachedData('industries', () => referenceDataApi.getIndustries());
  }

  /**
   * Get all innovation areas (cached)
   * @returns List of all innovation areas with IDs, names, and descriptions
   */
  async getInnovationAreas(): Promise<ApiInnovationAreasAllResponse> {
    return getCachedData('innovation-areas', () =>
      referenceDataApi.getAllInnovationAreas(),
    );
  }

  /**
   * Get all collaboration interests (cached)
   * @returns List of all collaboration interests with IDs, names, and descriptions
   */
  async getCollaborationInterests(): Promise<ApiCollaborationInterestsAllResponse> {
    return getCachedData('collaboration-interests', () =>
      referenceDataApi.getAllCollaborationInterests(),
    );
  }

  /**
   * Clear all cached data
   * Useful for testing or forcing a refresh
   */
  clearCache(): void {
    console.log('[Cache] Clearing all cached data');
    cache.clear();
  }

  /**
   * Clear specific cache entry
   * @param cacheKey The key of the cache entry to clear
   */
  clearCacheEntry(cacheKey: string): void {
    console.log(`[Cache] Clearing cache for: ${cacheKey}`);
    cache.delete(cacheKey);
  }

  /**
   * Get cache statistics
   * Useful for debugging and monitoring
   */
  getCacheStats(): {
    entries: number;
    keys: string[];
    details: Array<{ key: string; isValid: boolean; age: number }>;
  } {
    const entries = cache.size;
    const keys = Array.from(cache.keys());
    const details = keys.map((key) => {
      const entry = cache.get(key)!;
      const age = Date.now() - entry.timestamp;
      return {
        key,
        isValid: isCacheValid(entry.timestamp),
        age: Math.floor(age / 1000), // Age in seconds
      };
    });

    return { entries, keys, details };
  }
}

// Export singleton instance
export const referenceDataCache = new ReferenceDataCache();
