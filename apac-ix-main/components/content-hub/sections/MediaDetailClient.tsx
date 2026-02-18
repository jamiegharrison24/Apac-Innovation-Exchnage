// components/content-hub/media/MediaDetailClient.tsx
'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PillTag } from '@/components/ui/custom/PillTag';
import { Share, Heart, Clock, Eye, Calendar } from 'lucide-react';
import { VideoPlayer } from '@/components/ui/videoplayer';
import { ContentCarousel } from '@/components/content-hub/page/ContentCarousel';
import MediaCard from '@/components/content-hub/card/MediaCard';
import { cn } from '@/lib/utils/ui';
import type {
  MediaDetailedItem,
  MediaCardItem as ApiMediaItem,
} from '@/lib/schemas/content-hub/Medias';

/* ============================================================================
 * Types & Helpers
 * ========================================================================== */

type MediaItem = Omit<ApiMediaItem, 'views'> & { views?: number };

/**
 * Convert an unknown value to a finite number if possible.
 * Accepts strings containing digits and punctuation (commas, spaces, etc).
 */
function toNumberOrUndefined(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/** Normalize API media items to a local shape with numeric `views` when possible. */
function normalizeMediaItem(x: ApiMediaItem): MediaItem {
  return { ...x, views: toNumberOrUndefined((x as { views?: unknown }).views) };
}

/* ============================================================================
 * Component
 * ----------------------------------------------------------------------------
 * MediaDetailClient
 *
 * Client-side view for a single media item (video/podcast/etc). Matches the
 * Content Hub “media” orange theme for accents (icons, CTAs, headings).
 *
 * Theme reference:
 * - Nav/tab: bg-orange-100 text-orange-600 (dark: bg-orange-600/20 text-orange-400)
 * - Accents : text-orange-600 hover:text-orange-700 stroke-orange-600
 *             border-orange-500 focus-visible:ring-orange-500
 * ========================================================================== */

export default function MediaDetailClient({
  media,
}: {
  media: MediaDetailedItem;
}) {
  const [isLiked, setIsLiked] = useState(false);

  // Orange section theme tokens (kept here for easy reuse)
  const themeText = 'text-orange-600';
  const themeStroke = 'stroke-orange-600';
  const themeBorder = 'border-orange-500';
  const themeRing = 'focus-visible:ring-orange-500';
  // const themeTabBg =
  //   'bg-orange-100 text-orange-600 dark:bg-orange-600/20 dark:text-orange-400';

  /** Watch handler: MediaCard triggers this with an `id` to deep-link details. */
  const router = useRouter();
  const onWatchClick = useCallback(
    (mediaId: string) => {
      void router.push(`/content-hub/medias/${mediaId}`);
    },
    [router],
  );

  /** Per-type accent themes for the badge + avatar chip. */
  const getTypeTheme = (type: string) => {
    switch (type) {
      case 'podcast':
        return {
          badge: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
          chip: 'bg-gradient-to-br from-purple-500 to-pink-500',
        };
      case 'lesson':
        return {
          badge: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white',
          chip: 'bg-gradient-to-br from-blue-500 to-cyan-500',
        };
      case 'interview':
        return {
          badge: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white',
          chip: 'bg-gradient-to-br from-green-500 to-emerald-500',
        };
      default:
        return {
          badge: 'bg-gradient-to-r from-orange-500 to-orange-400 text-white',
          chip: 'bg-gradient-to-br from-orange-500 to-orange-400',
        };
    }
  };

  const typeTheme = getTypeTheme(media.type);

  /* --------------------------------- RENDER -------------------------------- */

  return (
    <>
      {/* Player */}
      <section className='my-8 w-full bg-black'>
        <VideoPlayer
          src={media.videoUrl}
          poster={media.thumbnail}
          title={media.title}
          accent='orange'
        />
      </section>

      {/* Details */}
      <section>
        <Card className='border-border/50 bg-gradient-to-br from-card to-card/50 shadow-xl backdrop-blur-sm'>
          <CardContent className='space-y-6 p-6 md:space-y-8 md:p-8'>
            {/* Heading */}
            <h1 className='text-balance text-3xl font-bold leading-tight text-foreground md:text-4xl'>
              {media.title}
            </h1>

            {/* Author + CTAs */}
            <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
              <div className='flex items-center gap-3'>
                {/* Neutral avatar chip (initials) */}
                <div className='flex size-10 items-center justify-center rounded-full bg-muted shadow-lg'>
                  <span className='text-sm font-semibold text-foreground'>
                    {media.author
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                </div>
                <div>
                  <p className='font-medium text-foreground'>{media.author}</p>
                  <p className='text-sm text-muted-foreground'>
                    Content Creator
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-3'>
                <Button
                  variant='outline'
                  size='lg'
                  onClick={() => setIsLiked(!isLiked)}
                  className={cn(
                    'transition-all duration-200 hover:scale-105',
                    themeBorder,
                    themeRing,
                    !isLiked && 'text-orange-600 hover:bg-orange-50',
                    isLiked &&
                      'border-red-500 bg-red-50 text-red-500 hover:bg-red-100',
                  )}
                >
                  <Heart
                    className={cn(
                      'mr-2 size-5',
                      isLiked ? 'fill-current' : '',
                      themeStroke,
                    )}
                  />
                  {isLiked ? 'Liked' : 'Like'}
                </Button>
                <Button
                  variant='outline'
                  size='lg'
                  className={cn(
                    'bg-transparent transition-all duration-200 hover:scale-105',
                    themeBorder,
                    themeRing,
                    'text-orange-600 hover:bg-orange-50',
                  )}
                >
                  <Share className={cn('mr-2 size-5', themeStroke)} />
                  Share
                </Button>
              </div>
            </div>

            {/* Type + Meta */}
            <div className='flex flex-wrap items-center gap-4'>
              <Badge
                className={cn(
                  'px-3 py-1 text-sm font-medium capitalize shadow-lg',
                  typeTheme.badge,
                )}
              >
                {media.type}
              </Badge>

              <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                <div className='flex items-center gap-1'>
                  <Eye className={cn('size-4', themeText)} />
                  <span>{media.views} views</span>
                </div>
                <div className='flex items-center gap-1'>
                  <Clock className={cn('size-4', themeText)} />
                  <span>{media.duration}</span>
                </div>
                <div className='flex items-center gap-1'>
                  <Calendar className={cn('size-4', themeText)} />
                  <span>
                    {new Date(media.publishedAt).toLocaleDateString('en-AU', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className='prose prose-lg max-w-none'>
              <p className='text-lg leading-relaxed text-foreground/90'>
                {media.description}
              </p>
            </div>

            {/* Tags */}
            <div className='space-y-3'>
              <h3
                className={cn(
                  'mt-5 text-sm font-semibold uppercase tracking-wide',
                  themeText,
                )}
              >
                Tags
              </h3>
              <div className='flex flex-wrap gap-3 md:gap-4'>
                {(media.tags ?? []).map((tag) => (
                  <PillTag key={tag} color='orange' variant='default'>
                    {tag}
                  </PillTag>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Related Media */}
      <section className='mt-10 md:mt-12'>
        <h2
          className={cn(
            'mb-4 flex items-center text-xl font-semibold tracking-tight md:mb-6 md:text-2xl',
            themeText,
          )}
        >
          Related Media
        </h2>

        <ContentCarousel
          items={(media.relatedMedia ?? [])
            .map(normalizeMediaItem)
            .map((m) => ({
              variant: 'small' as const,
              media: m,
            }))}
          itemClassName='basis-full px-2 sm:basis-1/2 md:basis-1/2 md:px-4 lg:basis-1/2 xl:basis-1/3'
          opts={{ align: 'start', loop: (media.relatedMedia?.length ?? 0) > 4 }}
        >
          {({ variant, media: m }) => (
            <MediaCard
              key={m.id}
              variant={variant}
              media={m}
              onWatchClick={onWatchClick}
              className='h-full'
            />
          )}
        </ContentCarousel>
      </section>
    </>
  );
}
