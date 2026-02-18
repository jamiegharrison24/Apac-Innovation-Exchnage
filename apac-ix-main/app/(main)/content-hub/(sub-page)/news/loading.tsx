/** Skeleton UI for the News listing page while data is loading. */
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

export default function Loading() {
  return (
    <div className='container mx-auto max-w-7xl px-4 py-6'>
      {/* Top Stories */}
      <section className='mb-10 md:mb-12'>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='grid grid-cols-1 grid-rows-2 gap-y-6 lg:grid-rows-3 xl:grid-cols-3 xl:grid-rows-1 xl:gap-x-6'>
          <Skeleton className='h-[280px] w-full rounded-xl xl:col-span-2' />
          <div className='grid grid-rows-2 gap-y-6 xl:col-span-1'>
            <Skeleton className='h-[130px] w-full rounded-xl' />
            <Skeleton className='h-[130px] w-full rounded-xl' />
          </div>
        </div>
      </section>

      {/* Editor's Picks */}
      <section className='mb-10 md:mb-12'>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='flex space-x-4 overflow-hidden pb-1 md:space-x-6'>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className='w-[280px] flex-none sm:w-[300px] md:w-[320px]'
            >
              <Skeleton className='h-40 w-full rounded-xl' />
            </div>
          ))}
        </div>
      </section>

      {/* Latest */}
      <section>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className='h-40 w-full rounded-xl' />
          ))}
        </div>
      </section>
    </div>
  );
}
