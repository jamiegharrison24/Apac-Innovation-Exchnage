// components/reports/ReportSkeleton.tsx
import { Skeleton } from '@/components/ui/skeleton';

export function ReportSkeleton() {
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

        {/* Report Header Skeleton */}
        <div className='mb-8 rounded-lg bg-white p-6 shadow-md'>
          <div className='flex flex-col gap-4'>
            {/* Category badge */}
            <Skeleton className='h-6 w-28 rounded-full' />

            {/* Title */}
            <Skeleton className='h-8 w-full max-w-2xl' />

            {/* Summary */}
            <div className='space-y-2'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-5/6' />
            </div>

            {/* Authors and metadata */}
            <div className='mt-2 flex flex-wrap items-center gap-4'>
              <div className='flex items-center gap-2'>
                <Skeleton className='size-10 rounded-full' />
                <div>
                  <Skeleton className='h-4 w-24' />
                  <Skeleton className='mt-1 h-3 w-32' />
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <Skeleton className='size-10 rounded-full' />
                <div>
                  <Skeleton className='h-4 w-24' />
                  <Skeleton className='mt-1 h-3 w-32' />
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className='flex justify-end gap-2'>
              <Skeleton className='h-9 w-20 rounded-md' />
              <Skeleton className='h-9 w-20 rounded-md' />
              <Skeleton className='h-9 w-20 rounded-md' />
              <Skeleton className='h-9 w-36 rounded-md' />
            </div>
          </div>
        </div>

        {/* Main content with sidebar */}
        <div className='flex flex-col gap-6 md:flex-row'>
          {/* Sidebar Skeleton */}
          <div className='w-full shrink-0 md:w-64'>
            <div className='rounded-lg bg-white shadow-md'>
              {/* Table of Contents */}
              <div className='border-b border-slate-200 p-4'>
                <Skeleton className='h-5 w-32' />
              </div>
              <div className='p-4'>
                <div className='space-y-3'>
                  <Skeleton className='h-8 w-full rounded-md' />
                  <Skeleton className='h-8 w-full rounded-md' />
                  <Skeleton className='h-8 w-full rounded-md' />
                  <Skeleton className='h-8 w-full rounded-md' />
                </div>
              </div>

              {/* AI Reading Assistant */}
              <div className='border-t border-slate-200 p-4'>
                <div className='rounded-md bg-purple-50 p-3'>
                  <Skeleton className='h-5 w-36 bg-purple-200' />
                  <Skeleton className='mt-2 h-3 w-48 bg-purple-200' />
                  <Skeleton className='mt-2 h-8 w-full rounded-md bg-white' />
                </div>
              </div>

              {/* Report Stats */}
              <div className='border-t border-slate-200 p-4'>
                <Skeleton className='mb-3 h-5 w-24' />
                <div className='space-y-2'>
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-4 w-16' />
                    <Skeleton className='h-5 w-10 rounded-full' />
                  </div>
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-4 w-16' />
                    <Skeleton className='h-5 w-10 rounded-full' />
                  </div>
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-4 w-16' />
                    <Skeleton className='h-4 w-16' />
                  </div>
                </div>
              </div>

              {/* Topics */}
              <div className='border-t border-slate-200 p-4'>
                <Skeleton className='mb-3 h-5 w-16' />
                <div className='flex flex-wrap gap-1'>
                  <Skeleton className='h-6 w-16 rounded-full' />
                  <Skeleton className='h-6 w-24 rounded-full' />
                  <Skeleton className='h-6 w-20 rounded-full' />
                  <Skeleton className='h-6 w-14 rounded-full' />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Skeleton */}
          <div className='flex-1'>
            {/* Report Content */}
            <div className='mb-8 rounded-lg bg-white p-6 shadow-md'>
              <div>
                <Skeleton className='mb-4 h-6 w-48' />
                <div className='space-y-2'>
                  <Skeleton className='h-4 w-full' />
                  <Skeleton className='h-4 w-full' />
                  <Skeleton className='h-4 w-3/4' />
                </div>
              </div>

              <div className='mt-12'>
                <Skeleton className='mb-4 h-6 w-36' />
                <div className='space-y-2'>
                  <Skeleton className='h-4 w-full' />
                  <Skeleton className='h-4 w-full' />
                  <Skeleton className='h-4 w-5/6' />
                  <Skeleton className='h-4 w-4/5' />
                </div>
              </div>

              {/* Visualization placeholder */}
              <div className='my-8'>
                <Skeleton className='mb-3 h-6 w-56' />
                <Skeleton className='h-64 w-full rounded-lg' />
                <Skeleton className='mt-2 h-3 w-2/3' />
              </div>
            </div>

            {/* Feedback Section */}
            <div className='mb-8 rounded-lg bg-white p-6 shadow-md'>
              <Skeleton className='mb-4 h-6 w-48' />
              <div className='flex gap-3'>
                <Skeleton className='h-9 w-28 rounded-md' />
                <Skeleton className='h-9 w-36 rounded-md' />
                <Skeleton className='h-9 w-28 rounded-md' />
              </div>

              {/* AI Recommendations */}
              <div className='mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4'>
                <div className='mb-3 flex items-center'>
                  <Skeleton className='mr-3 size-8 rounded-full' />
                  <div>
                    <Skeleton className='h-5 w-48' />
                    <Skeleton className='mt-1 h-3 w-36' />
                  </div>
                </div>

                <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
                  <Skeleton className='h-10 w-full rounded-md' />
                  <Skeleton className='h-10 w-full rounded-md' />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
