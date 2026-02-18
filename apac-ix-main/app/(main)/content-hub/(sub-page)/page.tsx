/**
 * Content Hub landing page (server component)
 *
 * Fetches datasets for the landing layout and passes them to HomeLayout,
 * matching the pattern used by other sub-pages (news, reports, events, media).
 */
import type { Metadata } from 'next';
import { HomeLayout } from '@/components/content-hub/sections/HomeLayout';
import { contentApi } from '@/lib/api';

// Always fetch fresh content for the hub landing
export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const title = 'Content Hub | APAC Innovation Exchange';
  const description =
    'Discover news, reports, events, and media from across APAC IX.';
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function Page() {
  // Personalized pools
  const [news5, reports5, events5, medias5] = await Promise.all([
    contentApi.getLatestNewsCH(5).catch(() => []),
    contentApi.getAllReports(5).catch(() => []),
    contentApi.getLatestEvents(5).catch(() => []),
    contentApi.getLatestMedias(5).catch(() => []),
  ]);

  // Trending pools
  const [editors5, mostDownloaded5, featuredEvents5, trendingMedias5] =
    await Promise.all([
      contentApi.getEditorsPickNews(5).catch(() => []),
      contentApi.getMostDownloadedReports(5).catch(() => []),
      contentApi.getFeaturedEvents(5).catch(() => []),
      contentApi.getTrendingMedias(5).catch(() => []),
    ]);

  // Latest rows
  const [latestNews, latestReports, upcomingEvents, latestMedias] =
    await Promise.all([
      contentApi.getLatestNewsCH(6).catch(() => []),
      contentApi.getAllReports(6).catch(() => []),
      contentApi.getLatestEvents(6).catch(() => []),
      contentApi.getLatestMedias(6).catch(() => []),
    ]);

  return (
    <HomeLayout
      initialPersonalized={{
        news: news5,
        reports: reports5,
        events: events5,
        medias: medias5,
      }}
      initialTrending={{
        news: editors5,
        reports: mostDownloaded5,
        events: featuredEvents5,
        medias: trendingMedias5,
      }}
      initialLatestNews={latestNews}
      initialLatestReports={latestReports}
      initialUpcomingEvents={upcomingEvents}
      initialLatestMedias={latestMedias}
    />
  );
}
