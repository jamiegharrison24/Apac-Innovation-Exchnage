/** Skeleton UI for the Events listing page while data is loading. */
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

export default function Loading() {
  return (
    <div className='container mx-auto max-w-7xl px-4 py-6'>
      {/* Featured Event Skeleton */}
      <section className='mb-12'>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='relative h-[300px] w-full overflow-hidden rounded-2xl sm:h-[380px]'>
          <Skeleton className='absolute inset-0 size-full' />
          <div className='absolute inset-x-4 bottom-4 space-y-3 sm:inset-x-8 sm:bottom-8 sm:space-y-4'>
            <div className='flex gap-2'>
              <Skeleton className='h-6 w-20 rounded-full' />
              <Skeleton className='h-6 w-24 rounded-full' />
            </div>
            <Skeleton className='h-8 w-3/4 sm:h-10' />
            <Skeleton className='h-4 w-2/3 sm:h-5' />
            <div className='flex gap-3 pt-2 sm:gap-4 sm:pt-4'>
              <Skeleton className='h-8 w-48 rounded-md' />
              <Skeleton className='h-8 w-40 rounded-md' />
            </div>
          </div>
        </div>
      </section>

      {/* Calendar + List */}
      <section>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12'>
          <div className='rounded-lg border p-4'>
            <Skeleton className='mb-3 h-6 w-36' />
            <Skeleton className='h-[320px] w-full' />
          </div>
          <div className='space-y-4'>
            <Skeleton className='h-8 w-60' />
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className='flex overflow-hidden rounded-xl border bg-card'
              >
                <Skeleton className='size-32 shrink-0 md:w-40' />
                <div className='flex-1 space-y-2 p-4 sm:p-5'>
                  <Skeleton className='h-5 w-5/6' />
                  <Skeleton className='h-4 w-2/3' />
                  <Skeleton className='h-10 w-full' />
                  <div className='flex gap-2'>
                    <Skeleton className='h-8 w-24' />
                    <Skeleton className='h-8 w-32' />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
