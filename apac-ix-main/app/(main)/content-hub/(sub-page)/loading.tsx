/**
 * Route-level loading fallback for the Content Hub home.
 * Renders skeleton placeholders that mirror the final layout.
 */
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className='container mx-auto max-w-7xl px-4 py-10'>
      <section className='mb-10'>
        <Skeleton className='mb-4 h-7 w-64' />
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className='overflow-hidden rounded-xl border'>
              <Skeleton className='aspect-video w-full' />
              <div className='space-y-2 p-4'>
                <Skeleton className='h-5 w-5/6' />
                <Skeleton className='h-3 w-2/3' />
              </div>
            </div>
          ))}
        </div>
      </section>
      {[
        'Trending',
        'Latest News',
        'Latest Reports',
        'Upcoming Events',
        'Latest Media',
      ].map((title) => (
        <section key={title} className='mb-10'>
          <Skeleton className='mb-4 h-7 w-48' />
          <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className='overflow-hidden rounded-xl border'>
                <Skeleton className='aspect-video w-full' />
                <div className='space-y-2 p-4'>
                  <Skeleton className='h-5 w-5/6' />
                  <Skeleton className='h-3 w-2/3' />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
