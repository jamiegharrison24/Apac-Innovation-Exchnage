/**
 * Route-level error boundary for news listing.
 * Re-render is triggered via `reset()` provided by Next.js.
 */
'use client';

import React, { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[News list] error boundary:', error);
  }, [error]);

  return (
    <div className='flex min-h-[50vh] items-center justify-center px-4'>
      <div className='max-w-lg text-center'>
        <h2 className='mb-2 text-2xl font-semibold'>
          Something went wrong loading news
        </h2>
        <p className='mb-6 text-muted-foreground'>
          Please try again. If the issue persists, check your connection and try
          again later.
        </p>
        <button
          onClick={() => reset()}
          className='rounded-md border border-blue-500 px-4 py-2 text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500'
        >
          Try again
        </button>
      </div>
    </div>
  );
}
