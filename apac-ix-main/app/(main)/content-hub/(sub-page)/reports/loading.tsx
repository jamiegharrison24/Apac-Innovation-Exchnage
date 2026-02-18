/** Skeleton UI for the Reports listing page while data is loading. */
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

export default function Loading() {
  return (
    <div className='container mx-auto max-w-7xl px-4 py-6'>
      <section className='mb-12'>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='overflow-hidden rounded-xl border'>
          <div className='flex flex-col md:flex-row'>
            <Skeleton className='h-40 w-full md:h-80 md:w-2/5' />
            <div className='flex-1 space-y-3 p-4'>
              <Skeleton className='h-4 w-24' />
              <Skeleton className='h-6 w-2/3' />
              <Skeleton className='h-3 w-full' />
              <Skeleton className='h-3 w-5/6' />
              <div className='space-x-2 pt-3'>
                <Skeleton className='inline-block h-8 w-24' />
                <Skeleton className='inline-block h-8 w-20' />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className='mb-12'>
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
              <div className='overflow-hidden rounded-xl border'>
                <Skeleton className='h-40 w-full' />
                <div className='space-y-2 p-4'>
                  <Skeleton className='h-5 w-5/6' />
                  <Skeleton className='h-3 w-2/3' />
                  <Skeleton className='h-3 w-full' />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className='mb-4 flex items-center gap-3'>
          <Skeleton className='h-6 w-2 rounded-full' />
          <Skeleton className='h-6 w-40' />
        </div>
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className='overflow-hidden rounded-xl border'>
              <Skeleton className='h-40 w-full' />
              <div className='space-y-2 p-4'>
                <Skeleton className='h-5 w-5/6' />
                <Skeleton className='h-3 w-2/3' />
                <Skeleton className='h-3 w-full' />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
