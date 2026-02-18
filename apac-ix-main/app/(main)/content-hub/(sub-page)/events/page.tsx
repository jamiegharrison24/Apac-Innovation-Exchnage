/**
 * Events listing page (server component)
 *
 * Fetches Featured and All events. Falls back to latest if the full list is empty.
 */
import { EventLayout } from '@/components/content-hub/sections/EventLayout';
import { contentApi } from '@/lib/api';
import type { Metadata } from 'next';

// Always fetch fresh events
export const dynamic = 'force-dynamic';

/** Metadata for the Events listing page. */
export function generateMetadata(): Metadata {
  const title = 'Events | Content Hub';
  const description =
    'Discover upcoming events, webinars, and delegations across the APAC Innovation Exchange.';
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

/** Server component: loads initial datasets for the events layout. */
export default async function Page() {
  const [featured, all] = await Promise.all([
    contentApi.getFeaturedEvents(1).catch(() => []),
    contentApi.getAllEvents(200).catch(() => []),
  ]);

  const initialFeatured = featured[0] ?? null;
  const initialEvents = all.length
    ? all
    : await contentApi.getLatestEvents(200).catch(() => []);

  return (
    <EventLayout
      initialFeatured={initialFeatured}
      initialEvents={initialEvents}
    />
  );
}
