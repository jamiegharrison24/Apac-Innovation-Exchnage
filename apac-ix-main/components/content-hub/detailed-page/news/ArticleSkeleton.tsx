// components/news/ArticleSkeleton.tsx
import { Skeleton } from '@/components/ui/skeleton';

export function ArticleSkeleton() {
  return (
    <div className='flex min-h-screen flex-col'>
      <main className='container mx-auto max-w-7xl px-4 py-6'>
        {/* Breadcrumb Skeleton */}
        <div className='mb-6 flex items-center space-x-2'>
          <Skeleton className='size-20' />
          <Skeleton className='size-4' />
          <Skeleton className='size-20' />
          <Skeleton className='size-4' />
          <Skeleton className='size-32' />
        </div>

        {/* Article Meta Skeleton */}
        <div className='mb-6 flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0'>
          <div className='flex items-center space-x-4'>
            <Skeleton className='size-24' />
            <Skeleton className='size-20' />
          </div>
          <div className='flex space-x-2'>
            <Skeleton className='size-8 rounded-full' />
            <Skeleton className='size-8 rounded-full' />
            <Skeleton className='size-8 rounded-full' />
          </div>
        </div>

        {/* Article Title Skeleton */}
        <Skeleton className='mb-4 h-10 w-3/4' />

        {/* Article Summary Skeleton */}
        <Skeleton className='mb-6 h-6 w-full' />

        {/* Article Tags Skeleton */}
        <div className='mb-6 flex flex-wrap gap-2'>
          <Skeleton className='h-6 w-20 rounded-full' />
          <Skeleton className='h-6 w-16 rounded-full' />
          <Skeleton className='h-6 w-24 rounded-full' />
          <Skeleton className='h-6 w-20 rounded-full' />
        </div>

        {/* Hero Image Skeleton */}
        <Skeleton className='mb-8 aspect-video w-full rounded-xl' />

        {/* Main Content Grid Skeleton */}
        <div className='grid grid-cols-1 gap-8 lg:grid-cols-12'>
          {/* Main Article Column Skeleton */}
          <div className='lg:col-span-8'>
            {/* Article Content Skeleton - Multiple paragraphs */}
            <div className='space-y-4'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-5/6' />
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-8 w-1/3' /> {/* Subheading */}
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-4/5' />
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-20 w-full' /> {/* Block quote */}
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-5/6' />
              <Skeleton className='h-8 w-1/3' /> {/* Subheading */}
              <div className='space-y-2 pl-5'>
                <Skeleton className='h-4 w-11/12' /> {/* List item */}
                <Skeleton className='h-4 w-10/12' /> {/* List item */}
                <Skeleton className='h-4 w-11/12' /> {/* List item */}
                <Skeleton className='h-4 w-9/12' /> {/* List item */}
              </div>
            </div>

            {/* Author Info Skeleton */}
            <div className='mt-10 border-t border-slate-200 pt-6 dark:border-slate-700'>
              <div className='flex items-center gap-4'>
                <Skeleton className='size-12 rounded-full' /> {/* Avatar */}
                <div className='space-y-2'>
                  <Skeleton className='h-4 w-40' /> {/* Name */}
                  <Skeleton className='h-3 w-60' /> {/* Title/Organization */}
                </div>
              </div>
            </div>

            {/* Article Navigation Skeleton */}
            <div className='mt-10 border-t border-slate-200 pt-6 dark:border-slate-700'>
              <div className='flex justify-between'>
                <div className='w-5/12'>
                  <Skeleton className='mb-2 h-4 w-20' />
                  <Skeleton className='h-5 w-full' />
                </div>
                <div className='w-5/12 text-right'>
                  <Skeleton className='mb-2 ml-auto h-4 w-20' />
                  <Skeleton className='h-5 w-full' />
                </div>
              </div>
            </div>

            {/* Comments Section Skeleton */}
            <div className='mt-10 border-t border-slate-200 pt-6 dark:border-slate-700'>
              <Skeleton className='mb-6 h-6 w-32' /> {/* Comments header */}
              {/* Comment input */}
              <div className='mb-6'>
                <div className='flex items-start space-x-3'>
                  <Skeleton className='size-10 rounded-full' /> {/* Avatar */}
                  <Skeleton className='h-20 w-full rounded-lg' />{' '}
                  {/* Input field */}
                </div>
              </div>
              {/* Comments */}
              <div className='space-y-6'>
                {/* Comment 1 */}
                <div className='rounded-lg border border-slate-200 p-4 dark:border-slate-700'>
                  <div className='mb-2 flex justify-between'>
                    <div className='flex items-center space-x-2'>
                      <Skeleton className='size-8 rounded-full' />{' '}
                      {/* Avatar */}
                      <div>
                        <Skeleton className='h-4 w-32' /> {/* Name */}
                        <Skeleton className='mt-1 h-3 w-40' />{' '}
                        {/* Organization */}
                      </div>
                    </div>
                    <Skeleton className='h-3 w-16' /> {/* Time */}
                  </div>
                  <Skeleton className='mt-3 h-4 w-full' />
                  <Skeleton className='mt-1 h-4 w-5/6' />
                  <Skeleton className='mt-1 h-4 w-full' />
                  <div className='mt-3 flex space-x-4'>
                    <Skeleton className='h-4 w-12' /> {/* Like */}
                    <Skeleton className='h-4 w-12' /> {/* Reply */}
                    <Skeleton className='h-4 w-12' /> {/* Share */}
                  </div>
                </div>

                {/* Comment 2 */}
                <div className='rounded-lg border border-slate-200 p-4 dark:border-slate-700'>
                  <div className='mb-2 flex justify-between'>
                    <div className='flex items-center space-x-2'>
                      <Skeleton className='size-8 rounded-full' />
                      <div>
                        <Skeleton className='h-4 w-28' />
                        <Skeleton className='mt-1 h-3 w-36' />
                      </div>
                    </div>
                    <Skeleton className='h-3 w-16' />
                  </div>
                  <Skeleton className='mt-3 h-4 w-full' />
                  <Skeleton className='mt-1 h-4 w-4/5' />
                  <div className='mt-3 flex space-x-4'>
                    <Skeleton className='h-4 w-12' />
                    <Skeleton className='h-4 w-12' />
                    <Skeleton className='h-4 w-12' />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Skeleton */}
          <div className='space-y-8 lg:col-span-4'>
            {/* Key Facts Skeleton */}
            <div className='rounded-xl border border-blue-100 bg-blue-50 p-6 dark:border-slate-800 dark:bg-slate-900'>
              <div className='mb-3 flex items-center justify-between'>
                <Skeleton className='h-5 w-24' /> {/* Title */}
                <Skeleton className='h-4 w-28 rounded-full' />{' '}
                {/* AI Generated badge */}
              </div>
              <div className='space-y-3'>
                <div className='flex items-start gap-2'>
                  <Skeleton className='mt-2 size-2 rounded-full' />{' '}
                  {/* Bullet */}
                  <Skeleton className='h-4 w-full' /> {/* Fact */}
                </div>
                <div className='flex items-start gap-2'>
                  <Skeleton className='mt-2 size-2 rounded-full' />
                  <Skeleton className='h-4 w-full' />
                </div>
                <div className='flex items-start gap-2'>
                  <Skeleton className='mt-2 size-2 rounded-full' />
                  <Skeleton className='h-4 w-full' />
                </div>
                <div className='flex items-start gap-2'>
                  <Skeleton className='mt-2 size-2 rounded-full' />
                  <Skeleton className='h-4 w-full' />
                </div>
                <div className='flex items-start gap-2'>
                  <Skeleton className='mt-2 size-2 rounded-full' />
                  <Skeleton className='h-4 w-full' />
                </div>
              </div>
            </div>

            {/* Related Articles Skeleton */}
            <div className='rounded-xl border border-slate-200 p-6 dark:border-slate-700'>
              <Skeleton className='mb-4 h-6 w-40' /> {/* Title */}
              <div className='space-y-4'>
                {/* Article 1 */}
                <div className='space-y-2'>
                  <Skeleton className='h-40 w-full rounded-lg' /> {/* Image */}
                  <Skeleton className='h-5 w-5/6' /> {/* Title */}
                  <Skeleton className='h-3 w-20' /> {/* Date */}
                  <Skeleton className='h-4 w-full' /> {/* Summary */}
                  <div className='flex gap-2'>
                    <Skeleton className='h-5 w-16 rounded-full' /> {/* Tag */}
                    <Skeleton className='h-5 w-20 rounded-full' /> {/* Tag */}
                  </div>
                </div>
                {/* Article 2 */}
                <div className='space-y-2 border-t border-slate-100 pt-4 dark:border-slate-700'>
                  <Skeleton className='h-40 w-full rounded-lg' />
                  <Skeleton className='h-5 w-4/5' />
                  <Skeleton className='h-3 w-20' />
                  <Skeleton className='h-4 w-full' />
                  <div className='flex gap-2'>
                    <Skeleton className='h-5 w-16 rounded-full' />
                    <Skeleton className='h-5 w-24 rounded-full' />
                  </div>
                </div>
              </div>
            </div>

            {/* Further Reading Skeleton */}
            <div className='rounded-xl border border-slate-200 p-6 dark:border-slate-700'>
              <Skeleton className='mb-4 h-6 w-36' /> {/* Title */}
              <div className='space-y-3'>
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-full' />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
