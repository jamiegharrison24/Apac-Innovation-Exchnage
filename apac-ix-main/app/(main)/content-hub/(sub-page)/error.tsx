/**
 * Route-level error boundary for the Content Hub home.
 *
 * Logs the error to console (replace with real telemetry as needed) and exposes
 * a reset button that lets Next.js re-render the route segment.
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
    console.error('[Content Hub Home] error boundary:', error);
  }, [error]);

  return (
    <div className='mx-auto max-w-xl px-4 py-20 text-center'>
      <h2 className='mb-2 text-2xl font-semibold'>Something went wrong</h2>
      <p className='mb-6 text-muted-foreground'>
        Please try again or come back later.
      </p>
      <button onClick={() => reset()} className='rounded-md border px-4 py-2'>
        Try again
      </button>
    </div>
  );
}
