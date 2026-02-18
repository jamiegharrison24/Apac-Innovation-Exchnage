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
      logLabel='Event detail'
      title='Something went wrong loading this event'
      description='Please try again. If the problem persists, check your connection or come back later.'
    />
  );
}
