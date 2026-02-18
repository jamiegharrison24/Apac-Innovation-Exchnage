/** Route-level error boundary for reports listing. */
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
    console.error('[Reports list] error boundary:', error);
  }, [error]);

  return (
    <div className='flex min-h-[50vh] items-center justify-center px-4'>
      <div className='max-w-lg text-center'>
        <h2 className='mb-2 text-2xl font-semibold'>
          Something went wrong loading reports
        </h2>
        <p className='mb-6 text-muted-foreground'>
          Please try again. If the issue persists, check your connection and try
          again later.
        </p>
        <button
          onClick={() => reset()}
          className='rounded-md border border-purple-500 px-4 py-2 text-purple-600 focus-visible:ring-2 focus-visible:ring-purple-500'
        >
          Try again
        </button>
      </div>
    </div>
  );
}
