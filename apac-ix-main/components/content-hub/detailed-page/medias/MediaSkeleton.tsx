// components/medias/MediaSkeleton.tsx
import { Skeleton } from '@/components/ui/skeleton';

export function MediaSkeleton() {
  return (
    <div className='flex min-h-screen flex-col'>
      <main className='container mx-auto max-w-7xl px-4 py-6'>
        {/* Breadcrumb Skeleton */}
        <div className='mb-6 flex items-center gap-2'>
          <Skeleton className='h-4 w-20' />
          <Skeleton className='size-4 rounded-full' />
          <Skeleton className='h-4 w-24' />
          <Skeleton className='size-4 rounded-full' />
          <Skeleton className='h-4 w-48' />
        </div>

        {/* Player area */}
        <Skeleton className='mb-8 aspect-video w-full rounded-xl' />

        {/* Title and actions */}
        <div className='mb-6 space-y-4 rounded-xl border border-border/50 bg-card p-6 shadow-sm'>
          {/* Title */}
          <Skeleton className='h-8 w-3/4' />

          {/* Author + CTAs */}
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-3'>
              <Skeleton className='size-10 rounded-full' />
              <div className='space-y-2'>
                <Skeleton className='h-4 w-40' />
                <Skeleton className='h-3 w-32' />
              </div>
            </div>
            <div className='flex items-center gap-3'>
              <Skeleton className='h-10 w-24 rounded-md' />
              <Skeleton className='h-10 w-24 rounded-md' />
            </div>
          </div>

          {/* Type + Meta */}
          <div className='flex flex-wrap items-center gap-4'>
            <Skeleton className='h-6 w-20 rounded-full' />
            <div className='flex items-center gap-4'>
              <Skeleton className='h-4 w-20' />
              <Skeleton className='h-4 w-16' />
              <Skeleton className='h-4 w-24' />
            </div>
          </div>

          {/* Description */}
          <div className='space-y-2'>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-5/6' />
            <Skeleton className='h-4 w-4/5' />
          </div>

          {/* Tags */}
          <div className='mt-4 flex flex-wrap gap-2'>
            <Skeleton className='h-6 w-20 rounded-full' />
            <Skeleton className='h-6 w-16 rounded-full' />
            <Skeleton className='h-6 w-24 rounded-full' />
            <Skeleton className='h-6 w-20 rounded-full' />
          </div>
        </div>

        {/* Related media */}
        <div>
          <Skeleton className='mb-4 h-6 w-40' />
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
            {[1, 2, 3].map((i) => (
              <div key={i} className='overflow-hidden rounded-xl border'>
                <Skeleton className='aspect-video w-full' />
                <div className='p-4'>
                  <Skeleton className='mb-2 h-5 w-3/4' />
                  <Skeleton className='h-4 w-1/2' />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
