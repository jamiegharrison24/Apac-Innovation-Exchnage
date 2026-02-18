'use client';

/**
 * ProfilePreviewSkeleton Component
 *
 * A simple skeleton loader that matches the PublicProfilePage layout.
 * Displays for 800ms before the actual profile content is shown.
 */
export function ProfilePreviewSkeleton() {
  return (
    <div className='min-h-screen animate-pulse bg-gray-50 p-8'>
      {/* Profile Header Skeleton */}
      <div className='mb-8 rounded-lg bg-white p-6 shadow-sm'>
        <div className='flex items-start gap-6'>
          {/* Avatar Skeleton */}
          <div className='size-24 shrink-0 rounded-full bg-gray-200' />

          <div className='flex-1 space-y-3'>
            {/* Name Skeleton */}
            <div className='h-8 w-64 rounded bg-gray-200' />
            {/* Title Skeleton */}
            <div className='h-5 w-48 rounded bg-gray-200' />
            {/* Meta Info Skeleton */}
            <div className='flex gap-4'>
              <div className='h-4 w-32 rounded bg-gray-200' />
              <div className='h-4 w-32 rounded bg-gray-200' />
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid Skeleton */}
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        {/* Main Content Column */}
        <div className='space-y-8 lg:col-span-2'>
          {/* Collaboration Section Skeleton */}
          <div className='rounded-lg bg-white p-6 shadow-sm'>
            <div className='mb-4 h-6 w-48 rounded bg-gray-200' />
            <div className='space-y-3'>
              <div className='h-4 w-full rounded bg-gray-200' />
              <div className='h-4 w-3/4 rounded bg-gray-200' />
            </div>
          </div>

          {/* About Section Skeleton */}
          <div className='rounded-lg bg-white p-6 shadow-sm'>
            <div className='mb-4 h-6 w-32 rounded bg-gray-200' />
            <div className='space-y-3'>
              <div className='h-4 w-full rounded bg-gray-200' />
              <div className='h-4 w-full rounded bg-gray-200' />
              <div className='h-4 w-2/3 rounded bg-gray-200' />
            </div>
          </div>

          {/* Skills Section Skeleton */}
          <div className='rounded-lg bg-white p-6 shadow-sm'>
            <div className='mb-4 h-6 w-32 rounded bg-gray-200' />
            <div className='flex flex-wrap gap-2'>
              <div className='h-8 w-24 rounded-full bg-gray-200' />
              <div className='h-8 w-32 rounded-full bg-gray-200' />
              <div className='h-8 w-28 rounded-full bg-gray-200' />
              <div className='h-8 w-36 rounded-full bg-gray-200' />
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className='space-y-8'>
          {/* Similar Profiles Skeleton */}
          <div className='rounded-lg bg-white p-6 shadow-sm'>
            <div className='mb-4 h-6 w-40 rounded bg-gray-200' />
            <div className='space-y-4'>
              <div className='h-16 w-full rounded bg-gray-200' />
              <div className='h-16 w-full rounded bg-gray-200' />
              <div className='h-16 w-full rounded bg-gray-200' />
            </div>
          </div>

          {/* Skill Exchange Skeleton */}
          <div className='rounded-lg bg-white p-6 shadow-sm'>
            <div className='mb-4 h-6 w-40 rounded bg-gray-200' />
            <div className='space-y-4'>
              <div className='h-16 w-full rounded bg-gray-200' />
              <div className='h-16 w-full rounded bg-gray-200' />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
