/**
 * useFilterState Hook
 *
 * Manages filter state synchronized with URL parameters.
 * Provides methods to update filters and automatically update the URL.
 */

'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export interface FilterState {
  knownSkills: string[];
  neededSkills: string[];
  industries: string[];
  geographicPreferences: string[];
  languages: string[];
  sortBy: string;
  availability: string[];
  search: string;
  page: number;
}

export function useFilterState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Parse current filters from URL
  const filters = useMemo<FilterState>(
    () => ({
      knownSkills:
        searchParams.get('knownSkills')?.split(',').filter(Boolean) || [],
      neededSkills:
        searchParams.get('neededSkills')?.split(',').filter(Boolean) || [],
      industries:
        searchParams.get('industries')?.split(',').filter(Boolean) || [],
      geographicPreferences:
        searchParams.get('geo')?.split(',').filter(Boolean) || [],
      languages:
        searchParams.get('languages')?.split(',').filter(Boolean) || [],
      sortBy: searchParams.get('sortBy') || 'recent',
      availability:
        searchParams.get('availability')?.split(',').filter(Boolean) || [],
      search: searchParams.get('search') || '',
      page: parseInt(searchParams.get('page') || '1', 10),
    }),
    [searchParams],
  );

  // Update URL with new filters
  const updateFilters = useCallback(
    (newFilters: Partial<FilterState>, resetPage = true) => {
      const params = new URLSearchParams(searchParams.toString());

      const updatedFilters = { ...filters, ...newFilters };

      // Set or delete each filter param
      Object.entries(updatedFilters).forEach(([key, value]) => {
        if (Array.isArray(value) && value.length > 0) {
          // Map geographicPreferences to 'geo' for shorter URL
          const paramKey = key === 'geographicPreferences' ? 'geo' : key;
          params.set(paramKey, value.join(','));
        } else if (value && !Array.isArray(value) && key !== 'page') {
          params.set(key, String(value));
        } else if (key !== 'page') {
          // Map geographicPreferences to 'geo' for deletion too
          const paramKey = key === 'geographicPreferences' ? 'geo' : key;
          params.delete(paramKey);
        }
      });

      // Reset to page 1 when filters change (unless explicitly setting page)
      if (resetPage && !('page' in newFilters)) {
        params.set('page', '1');
      } else {
        params.set('page', String(updatedFilters.page));
      }

      // Use replace to avoid polluting browser history
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [filters, pathname, router, searchParams],
  );

  return { filters, updateFilters };
}
