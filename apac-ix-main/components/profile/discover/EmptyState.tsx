/**
 * EmptyState Component
 *
 * Displays when no profiles are found matching the search criteria.
 * Provides helpful guidance to users on how to adjust their search.
 */

import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title?: string;
  description?: string;
  onClearFilters?: () => void;
  showClearButton?: boolean;
}

export function EmptyState({
  title = 'No profiles found',
  description = 'Try adjusting your filters or search criteria to see more results.',
  onClearFilters,
  showClearButton = false,
}: EmptyStateProps) {
  return (
    <div
      className='flex min-h-[400px] flex-col items-center justify-center px-4 py-12 text-center'
      role='status'
      aria-live='polite'
      aria-atomic='true'
    >
      <div className='mb-4 rounded-full bg-gray-100 p-6'>
        <Search className='size-12 text-gray-400' aria-hidden='true' />
      </div>

      <h3
        id='empty-state-title'
        className='mb-2 text-xl font-semibold text-gray-900'
      >
        {title}
      </h3>

      <p
        id='empty-state-description'
        className='mb-6 max-w-md text-sm text-gray-600'
      >
        {description}
      </p>

      {showClearButton && onClearFilters && (
        <Button
          onClick={onClearFilters}
          variant='outline'
          className='min-h-[44px]'
          aria-describedby='empty-state-description'
        >
          Clear all filters
        </Button>
      )}
    </div>
  );
}
