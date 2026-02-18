/**
 * Media listing page (server component)
 *
 * Fetches Featured, Trending, and Latest media and renders them via
 * the presentational `MediaLayout`.
 */
import { MediaLayout } from '@/components/content-hub/sections/MediaLayout';
import { contentApi } from '@/lib/api';
import type { Metadata } from 'next';

// Always fetch fresh media
export const dynamic = 'force-dynamic';

/** Metadata for the Media listing page. */
export function generateMetadata(): Metadata {
  const title = 'Media | Content Hub';
  const description =
    'Watch and listen to the latest media from the APAC Innovation Exchange.';
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** Server component: loads initial datasets for the media layout. */
export default async function Page() {
  const [featured, trending, latest] = await Promise.all([
    contentApi.getFeaturedMedia().catch(() => null),
    contentApi.getTrendingMedias(12).catch(() => []),
    contentApi.getLatestMedias(64).catch(() => []),
  ]);

  return (
    <MediaLayout
      initialFeatured={featured}
      initialTrending={trending}
      initialLatest={latest}
    />
  );
}
