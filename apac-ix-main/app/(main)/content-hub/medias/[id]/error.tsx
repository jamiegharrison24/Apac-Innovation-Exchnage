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
      logLabel='Media detail'
      title='Something went wrong loading this media'
      description='Please try again. If the problem persists, check your connection or come back later.'
      buttonClassName='rounded-md border border-orange-500 px-4 py-2 text-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500'
    />
  );
}
