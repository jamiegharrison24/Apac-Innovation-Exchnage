/**
 * ProfileDiscoveryGrid Component
 *
 * Grid layout container for profile cards with responsive behavior.
 * Desktop: 3 columns, Tablet: 2 columns, Mobile: 1 column
 */

'use client';

import DiscoveryProfileCard from '@/components/profile/discover/DiscoveryProfileCard';
import { DiscoveryGridSkeleton } from '@/components/profile/discover/DiscoveryGridSkeleton';
import { EmptyState } from '@/components/profile/discover/EmptyState';
import type { DiscoverProfile } from '@/lib/types/profile';

interface ProfileDiscoveryGridProps {
  profiles: DiscoverProfile[];
  loading?: boolean;
  isAuthenticated?: boolean;
  sortBy?: string;
}

export function ProfileDiscoveryGrid({
  profiles,
  loading = false,
  isAuthenticated = false,
  sortBy = 'recent',
}: ProfileDiscoveryGridProps) {
  // Loading state
  if (loading) {
    return <DiscoveryGridSkeleton />;
  }

  // Empty state
  if (profiles.length === 0) {
    return (
      <EmptyState
        title='No profiles found'
        description='Try adjusting your filters or search criteria to see more results.'
      />
    );
  }

  return (
    <div
      className='grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
      id='profile-results'
      role='list'
      aria-label='Profile discovery results'
    >
      {profiles.map((profile) => (
        <div key={profile.id} role='listitem'>
          <DiscoveryProfileCard
            profile={profile}
            isAuthenticated={isAuthenticated}
            sortBy={sortBy}
          />
        </div>
      ))}
    </div>
  );
}
