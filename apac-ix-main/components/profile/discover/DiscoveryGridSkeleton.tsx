/**
 * DiscoveryGridSkeleton Component
 *
 * Loading skeleton for the profile discovery grid.
 * Displays placeholder cards while data is being fetched.
 */

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface DiscoveryGridSkeletonProps {
  count?: number;
}

export function DiscoveryGridSkeleton({
  count = 6,
}: DiscoveryGridSkeletonProps) {
  return (
    <div
      className='grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
      role='status'
      aria-busy='true'
      aria-label='Loading profiles'
    >
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className='overflow-hidden'>
          <CardContent className='p-6'>
            {/* Privacy Badge Skeleton */}
            <div className='absolute right-3 top-3'>
              <Skeleton className='h-5 w-20' />
            </div>

            {/* Profile Image and Name */}
            <div className='mb-4 flex flex-col items-center'>
              <Skeleton className='mb-3 size-24 rounded-full' />
              <Skeleton className='mb-2 h-6 w-32' />
              <Skeleton className='h-4 w-24' />
            </div>

            {/* Location */}
            <div className='mb-3 flex justify-center'>
              <Skeleton className='h-3 w-28' />
            </div>

            {/* Languages */}
            <div className='mb-4'>
              <Skeleton className='mb-2 h-3 w-16' />
              <div className='flex flex-wrap gap-1'>
                <Skeleton className='h-5 w-16' />
                <Skeleton className='h-5 w-14' />
                <Skeleton className='h-5 w-20' />
              </div>
            </div>

            {/* Button */}
            <Skeleton className='h-10 w-full' />
          </CardContent>
        </Card>
      ))}
      <span className='sr-only'>Loading profiles, please wait...</span>
    </div>
  );
}
