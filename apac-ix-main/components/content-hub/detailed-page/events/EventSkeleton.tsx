// components/events/EventSkeleton.tsx
import { Skeleton } from '@/components/ui/skeleton';

export function EventSkeleton() {
  return (
    <div className='flex min-h-screen flex-col bg-[#f9f9fb]'>
      <main className='container mx-auto max-w-7xl px-4 py-10 md:px-6'>
        {/* Breadcrumb Skeleton */}
        <div className='mb-6 flex items-center space-x-2'>
          <Skeleton className='h-4 w-16' />
          <Skeleton className='size-4' />
          <Skeleton className='h-4 w-24' />
          <Skeleton className='size-4' />
          <Skeleton className='h-4 w-32' />
        </div>

        {/* Event Header Skeleton */}
        <div className='relative mb-10 aspect-[3/1] w-full overflow-hidden rounded-2xl bg-gray-200'>
          <div className='absolute inset-0 flex flex-col justify-center p-8'>
            <Skeleton className='mb-4 h-12 w-3/4' />
            <div className='mb-6 flex flex-wrap gap-4'>
              <Skeleton className='h-8 w-32 rounded-full' />
              <Skeleton className='h-8 w-32 rounded-full' />
              <Skeleton className='h-8 w-32 rounded-full' />
            </div>
            <Skeleton className='h-10 w-36' />
          </div>
        </div>

        {/* Action Buttons Skeleton */}
        <div className='mb-8 grid grid-cols-1 gap-4 md:grid-cols-3'>
          <Skeleton className='h-12 w-full rounded-md' />
          <Skeleton className='h-12 w-full rounded-md' />
          <Skeleton className='h-12 w-full rounded-md' />
        </div>

        {/* Countdown Skeleton */}
        <div className='mb-8 rounded-xl border border-gray-100 bg-white p-6'>
          <div className='mb-4 flex items-center'>
            <Skeleton className='mr-2 size-6' />
            <Skeleton className='h-6 w-48' />
          </div>
          <div className='grid grid-cols-4 gap-4'>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className='text-center'>
                <Skeleton className='mb-2 h-16 w-full rounded-lg' />
                <Skeleton className='mx-auto h-4 w-12' />
              </div>
            ))}
          </div>
        </div>

        {/* Main Content and Sidebar Grid */}
        <div className='mb-12 grid gap-8 md:grid-cols-3'>
          {/* Main Content Area - 2/3 width */}
          <div className='space-y-8 md:col-span-2'>
            {/* About Section Skeleton */}
            <div className='rounded-xl bg-white p-6'>
              <div className='mb-4 flex items-center'>
                <Skeleton className='mr-3 h-8 w-2 rounded-full' />
                <Skeleton className='h-8 w-48' />
              </div>
              <Skeleton className='mb-6 h-20 w-full' />
              <div className='grid gap-6 md:grid-cols-2'>
                <Skeleton className='h-32 w-full rounded-lg' />
                <Skeleton className='h-32 w-full rounded-lg' />
              </div>
            </div>

            {/* Speakers Section Skeleton */}
            <div className='rounded-xl bg-white p-6'>
              <div className='mb-4 flex items-center'>
                <Skeleton className='mr-3 h-8 w-2 rounded-full' />
                <Skeleton className='h-8 w-48' />
              </div>
              <div className='mb-4 grid grid-cols-1 gap-4 md:grid-cols-3'>
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className='flex flex-col items-center rounded-lg border p-4'
                  >
                    <Skeleton className='mb-3 size-20 rounded-full' />
                    <Skeleton className='mb-2 h-5 w-32' />
                    <Skeleton className='mb-2 h-4 w-24' />
                    <Skeleton className='h-8 w-28' />
                  </div>
                ))}
              </div>
              <div className='flex justify-center'>
                <Skeleton className='h-8 w-40' />
              </div>
            </div>

            {/* FAQ Section Skeleton */}
            <div className='rounded-xl bg-white p-6'>
              <div className='mb-4 flex items-center'>
                <Skeleton className='mr-3 h-8 w-2 rounded-full' />
                <Skeleton className='h-8 w-48' />
              </div>
              <div className='space-y-4'>
                {[1, 2, 3].map((i) => (
                  <div key={i} className='border-b pb-4'>
                    <Skeleton className='mb-2 h-6 w-full' />
                    <Skeleton className='h-4 w-3/4' />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - 1/3 width */}
          <div className='space-y-6'>
            {/* Event Details Skeleton */}
            <div className='rounded-xl border-t-4 border-[#BA7AFF] bg-white p-6'>
              <Skeleton className='mb-4 h-6 w-32' />
              <div className='space-y-4'>
                {[1, 2, 3].map((i) => (
                  <div key={i} className='flex'>
                    <Skeleton className='mr-3 size-10 rounded-full' />
                    <div>
                      <Skeleton className='mb-1 h-5 w-24' />
                      <Skeleton className='mb-1 h-4 w-32' />
                      <Skeleton className='h-4 w-32' />
                    </div>
                  </div>
                ))}
              </div>
              <Skeleton className='mt-6 h-40 w-full rounded-lg' />
            </div>

            {/* Event Tags Skeleton */}
            <div className='rounded-xl bg-white p-6'>
              <Skeleton className='mb-3 h-6 w-32' />
              <div className='flex flex-wrap gap-2'>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className='h-8 w-24 rounded-full' />
                ))}
              </div>
            </div>

            {/* Why Attend Skeleton */}
            <div className='rounded-xl bg-white bg-gradient-to-br from-purple-50 to-white p-6'>
              <Skeleton className='mb-3 h-6 w-32' />
              <div className='space-y-3'>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className='flex items-center'>
                    <Skeleton className='mr-2 size-4' />
                    <Skeleton className='h-4 w-52' />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Events Skeleton */}
        <div className='mb-12'>
          <div className='mb-6 flex items-center'>
            <Skeleton className='mr-3 h-8 w-2 rounded-full' />
            <Skeleton className='h-8 w-48' />
          </div>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3'>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className='overflow-hidden rounded-lg border bg-white'
              >
                <Skeleton className='h-40 w-full' />
                <div className='p-4'>
                  <Skeleton className='mb-2 h-6 w-4/5' />
                  <div className='mb-3 flex items-center'>
                    <Skeleton className='mr-1 size-4' />
                    <Skeleton className='h-4 w-24' />
                  </div>
                  <Skeleton className='h-8 w-full rounded-md' />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
