/**
 * Media detail page (server component)
 *
 * Streams the detail content for a media item with a skeleton fallback.
 * Fetches data via `contentApi`, handles notFound, and renders the client detail.
 */
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DynamicBreadcrumb } from '@/components/navigation';
import MediaDetailClient from '@/components/content-hub/sections/MediaDetailClient';
import { MediaSkeleton } from '@/components/content-hub/detailed-page/medias/MediaSkeleton';
import { contentApi } from '@/lib/api';

/** SEO metadata for Media detail derived from the media payload. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const media = await contentApi.getMediaById(id);
    const thumbnail =
      typeof media.thumbnail === 'string'
        ? media.thumbnail
        : media.thumbnail?.url;
    const title = media.title;
    const description = media.description;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'video.other',
        images: thumbnail ? [thumbnail] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: thumbnail ? [thumbnail] : undefined,
      },
    };
  } catch {
    return { title: 'Media', description: 'Media detail' };
  }
}

/** Wrapper component streaming inner content under Suspense. */
export default function MediaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<MediaSkeleton />}>
      <MediaDetailContent params={params} />
    </Suspense>
  );
}

async function MediaDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Resolve the dynamic route parameter in Next 15
  const { id } = await params;
  let media;
  try {
    media = await contentApi.getMediaById(id);
  } catch (e) {
    if (
      e instanceof Error &&
      (e.message.includes('404') || e.message.includes('Invalid media payload'))
    ) {
      notFound();
    }
    throw e;
  }

  return (
    <div className='flex min-h-screen flex-col'>
      <main className='container mx-auto max-w-7xl px-4 py-6'>
        {/* Breadcrumb */}
        <div className='mb-10'>
          <DynamicBreadcrumb currentLabel={media.title} />
        </div>
        {/* Media Detail Client */
        /**
         * The heavy interactive part is a client component (`MediaDetailClient`).
         * This page server-component is responsible only for data loading and shell.
         */}
        <MediaDetailClient media={media} />
      </main>
    </div>
  );
}
