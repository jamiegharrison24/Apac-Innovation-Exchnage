/** Skeleton UI for the Media listing page while data is loading. */
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

export default function Loading() {
  return (
    <div className='container mx-auto max-w-7xl px-4 py-6'>
      {/* Featured Media Skeleton */}
      <section className='mb-12'>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='relative h-[400px] w-full overflow-hidden rounded-2xl'>
          <Skeleton className='absolute inset-0 size-full' />
          <div className='absolute inset-x-4 bottom-4 space-y-3 sm:inset-x-8 sm:bottom-8'>
            <Skeleton className='h-8 w-3/4 sm:h-10' />
            <Skeleton className='h-4 w-1/2' />
            <div className='flex gap-3 pt-2'>
              <Skeleton className='h-10 w-32 rounded-md' />
              <Skeleton className='h-10 w-28 rounded-md' />
            </div>
          </div>
        </div>
      </section>

      {/* Trending Media Skeleton */}
      <section className='mb-12'>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='flex space-x-4 overflow-hidden pb-1 md:space-x-6'>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className='w-[300px] flex-none sm:w-[320px] md:w-[340px]'
            >
              <div className='overflow-hidden rounded-xl bg-muted/30'>
                <Skeleton className='aspect-video w-full' />
                <div className='p-4'>
                  <Skeleton className='mb-2 h-5 w-5/6' />
                  <Skeleton className='mb-4 h-3 w-2/3' />
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-9 w-24 rounded-md' />
                    <div className='flex gap-2'>
                      <Skeleton className='size-8 rounded-full' />
                      <Skeleton className='size-8 rounded-full' />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Media Skeleton */}
      <section>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className='overflow-hidden rounded-xl bg-muted/30'>
              <Skeleton className='aspect-video w-full' />
              <div className='p-4'>
                <Skeleton className='mb-2 h-5 w-5/6' />
                <Skeleton className='mb-1.5 h-3 w-full' />
                <Skeleton className='h-3 w-2/3' />
                <div className='mt-4 flex items-center justify-between'>
                  <Skeleton className='h-9 w-24 rounded-md' />
                  <div className='flex gap-2'>
                    <Skeleton className='size-8 rounded-full' />
                    <Skeleton className='size-8 rounded-full' />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
