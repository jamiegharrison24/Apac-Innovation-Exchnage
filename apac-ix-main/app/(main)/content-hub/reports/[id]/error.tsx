'use client';

import { ContentHubDetailError } from '@/components/content-hub/detailed-page/shared/ContentHubDetailError';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ContentHubDetailError
      error={error}
      reset={reset}
      logLabel='Report detail'
      title='Something went wrong loading this report'
      description='Please try again. If the problem persists, check your connection or come back later.'
      buttonClassName='rounded-md border border-purple-500 px-4 py-2 text-purple-600 focus-visible:ring-2 focus-visible:ring-purple-500'
    />
  );
}
