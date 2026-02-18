/**
 * News listing page (server component)
 *
 * Fetches Top Stories, Editor’s Picks and Latest news from the backend API and
 * passes them to the presentational `NewsLayout`.
 */
import { NewsLayout } from '@/components/content-hub/sections/NewsLayout';
import { contentApi } from '@/lib/api';
import type { Metadata } from 'next';

// Always fetch fresh news
export const dynamic = 'force-dynamic';

/** Metadata for the News listing page. */
export function generateMetadata(): Metadata {
  const title = 'News | Content Hub';
  const description =
    'Top stories, editor’s picks, and the latest industry updates across the APAC Innovation Exchange.';
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** Server component: loads initial datasets for the news layout. */
export default async function Page() {
  const [top, editors, latest] = await Promise.all([
    contentApi.getTopNews(3).catch(() => []),
    contentApi.getEditorsPickNews(20).catch(() => []),
    contentApi.getLatestNewsCH(60).catch(() => []),
  ]);

  return (
    <NewsLayout
      initialTopStories={top}
      initialEditorsPicks={editors}
      initialLatest={latest}
    />
  );
}
