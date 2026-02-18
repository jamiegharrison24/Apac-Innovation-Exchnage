'use client';

import { useEffect } from 'react';

interface ContentHubDetailErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  logLabel: string;
  title: string;
  description: string;
  buttonClassName?: string;
}

export function ContentHubDetailError({
  error,
  reset,
  logLabel,
  title,
  description,
  buttonClassName = 'rounded-md border border-blue-500 px-4 py-2 text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500',
}: ContentHubDetailErrorProps) {
  useEffect(() => {
    console.error(`[${logLabel}] error boundary:`, error);
  }, [error, logLabel]);

  return (
    <div className='flex min-h-[50vh] items-center justify-center px-4'>
      <div className='max-w-lg text-center'>
        <h2 className='mb-2 text-2xl font-semibold'>{title}</h2>
        <p className='mb-6 text-muted-foreground'>{description}</p>
        <button onClick={() => reset()} className={buttonClassName}>
          Try again
        </button>
      </div>
    </div>
  );
}
