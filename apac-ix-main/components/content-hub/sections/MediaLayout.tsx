// components/content-hub/sections/MediaLayout.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Star, TrendingUp, ListVideo } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import { useRouter } from 'next/navigation';
import MediaCard from '../card/MediaCard';
import { SectionHeader } from '../page/SectionHeader';
import { ContentPagination } from '../page/ContentPagination';
import { ContentCarousel } from '../page/ContentCarousel';

import type { MediaCardItem as ApiMediaItem } from '@/lib/schemas/content-hub/Medias';
import { contentApi } from '@/lib/api';

/* ============================================================================
 * Types & Normalizers
 * ----------------------------------------------------------------------------
 * `MediaCard` expects `views?: number`. API may return string/number or omit it.
 * We normalize here (UI-agnostic) to keep the card presentation pure.
 * ========================================================================== */

type MediaItem = Omit<ApiMediaItem, 'views'> & { views?: number };

/** Convert a loose views value into a finite number when possible. */
function toNumberOrUndefined(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/** Normalize API item to the shape `MediaCard` expects. */
function normalizeMediaItem(x: ApiMediaItem): MediaItem {
  return { ...x, views: toNumberOrUndefined((x as { views?: unknown }).views) };
}

/* ============================================================================
 * Skeletons
 * ========================================================================== */

const MediaCardSkeleton: React.FC<{
  variant: 'small' | 'medium' | 'hero';
  className?: string;
}> = ({ variant, className }) => {
  if (variant === 'hero') {
    return (
      <div
        className={cn(
          'relative h-[400px] w-full animate-pulse overflow-hidden rounded-2xl bg-muted/30 sm:h-[500px]',
          className,
        )}
      >
        <div className='absolute inset-x-4 bottom-4 z-10 space-y-4 sm:inset-x-8 sm:bottom-8'>
          <div className='h-8 w-3/4 rounded bg-muted/40 sm:h-10' />
          <div className='h-4 w-full rounded bg-muted/40' />
          <div className='flex gap-4 pt-2'>
            <div className='h-10 w-32 rounded-md bg-muted/40' />
            <div className='h-10 w-28 rounded-md bg-muted/40' />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'w-full max-w-sm animate-pulse overflow-hidden rounded-xl bg-muted/30',
        className,
      )}
    >
      <div className='aspect-video w-full bg-muted/40' />
      <div className='p-4'>
        <div className='mb-2 h-5 w-5/6 rounded bg-muted/40' />
        <div className='mb-4 space-y-1.5'>
          <div className='h-3 w-full rounded bg-muted/40' />
          <div className='h-3 w-2/3 rounded bg-muted/40' />
        </div>
        <div className='flex items-center justify-between'>
          <div className='h-9 w-24 rounded-md bg-muted/40' />
          <div className='flex gap-2'>
            <div className='size-8 rounded-full bg-muted/40' />
            <div className='size-8 rounded-full bg-muted/40' />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * Component
 * ----------------------------------------------------------------------------
 * MediaLayout
 *
 * Sections:
 *  - Featured Media   : single hero card (or skeleton / empty state)
 *  - Trending Media   : carousel of small cards
 *  - Latest Media     : paginated grid of medium cards
 *
 * Data strategy:
 *  - Accepts `initial*` props (SSR/ISR) and hydrates missing pools client-side.
 *  - All mapping/normalizing is local to avoid coupling card components to API.
 * ========================================================================== */

export const MediaLayout: React.FC<{
  initialFeatured?: ApiMediaItem | null;
  initialTrending?: ApiMediaItem[];
  initialLatest?: ApiMediaItem[];
}> = ({ initialFeatured = null, initialTrending = [], initialLatest = [] }) => {
  /* --------------------------------- STATE --------------------------------- */
  // Normalized data pools
  const [featured, setFeatured] = useState<MediaItem | null>(
    initialFeatured ? normalizeMediaItem(initialFeatured) : null,
  );
  const [trending, setTrending] = useState<MediaItem[]>(
    initialTrending.map(normalizeMediaItem),
  );
  const [allLatestMedia, setAllLatestMedia] = useState<MediaItem[]>(
    initialLatest.map(normalizeMediaItem),
  );
  const [latestPageItems, setLatestPageItems] = useState<MediaItem[]>([]);

  // Paging
  const [latestCurrentPage, setLatestCurrentPage] = useState(1);
  const [totalLatestItems, setTotalLatestItems] = useState(
    initialLatest.length,
  );
  const [itemsPerPage, setItemsPerPage] = useState(6);

  // Loading flags (per section)
  const [isLoading, setIsLoading] = useState({
    featured: featured === null,
    trending: trending.length === 0,
    latest: allLatestMedia.length === 0,
  });

  const router = useRouter();

  /* ------------------------------- HANDLERS -------------------------------- */
  /** Watch handler: routes to detail by ID (MediaCard calls this with `id`). */
  const onWatchClick = useCallback(
    (mediaId: string) => {
      void router.push(`/content-hub/medias/${mediaId}`);
    },
    [router],
  );

  /* --------------------------- RESPONSIVE SIZING ---------------------------- */
  /**
   * Adjust `itemsPerPage` by viewport to roughly keep ~2 rows visible on grid.
   * Also clamp current page if total pages shrink on resize.
   */
  useEffect(() => {
    const compute = () => {
      if (typeof window === 'undefined') return;
      const w = window.innerWidth;
      let per = 6;
      if (w >= 1024)
        per = 6; // lg: 3 cols x 2 rows
      else if (w >= 768)
        per = 4; // md: 2 cols x 2 rows
      else if (w >= 640)
        per = 4; // sm/md: 2 cols x 2 rows
      else per = 4;

      setItemsPerPage((prev) => (prev !== per ? per : prev));

      const newTotalPages = Math.max(1, Math.ceil(totalLatestItems / per));
      setLatestCurrentPage((p) => Math.min(p, newTotalPages));
    };

    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, [totalLatestItems]);

  /* -------------------------------- FETCHING -------------------------------- */
  /** Initial load: Featured & Trending (use provided initial data if present). */
  useEffect(() => {
    let mounted = true;

    const loadFeatured = async () => {
      try {
        setIsLoading((s) => ({ ...s, featured: true }));
        const nextApi =
          initialFeatured ??
          (await contentApi.getFeaturedMedia().catch(() => null));
        if (!mounted) return;
        setFeatured(nextApi ? normalizeMediaItem(nextApi) : null);
      } finally {
        if (mounted) setIsLoading((s) => ({ ...s, featured: false }));
      }
    };

    const loadTrending = async () => {
      try {
        setIsLoading((s) => ({ ...s, trending: true }));
        const api = initialTrending.length
          ? initialTrending
          : await contentApi.getTrendingMedias(12).catch(() => []);
        if (!mounted) return;
        setTrending(api.map(normalizeMediaItem));
      } finally {
        if (mounted) setIsLoading((s) => ({ ...s, trending: false }));
      }
    };

    void loadFeatured();
    void loadTrending();

    return () => {
      mounted = false;
    };
  }, [initialFeatured, initialTrending]);

  /** Latest pool: use initial if provided; otherwise fetch once. */
  useEffect(() => {
    let mounted = true;

    const loadLatest = async () => {
      try {
        setIsLoading((s) => ({ ...s, latest: true }));
        if (initialLatest.length > 0) {
          if (!mounted) return;
          const normalized = initialLatest.map(normalizeMediaItem);
          setAllLatestMedia(normalized);
          setTotalLatestItems(normalized.length);
          return;
        }
        const api = await contentApi.getLatestMedias(64).catch(() => []);
        if (!mounted) return;
        const normalized = api.map(normalizeMediaItem);
        setAllLatestMedia(normalized);
        setTotalLatestItems(normalized.length);
      } finally {
        if (mounted) setIsLoading((s) => ({ ...s, latest: false }));
      }
    };

    void loadLatest();
    return () => {
      mounted = false;
    };
  }, [initialLatest]);

  /** Slice current page items from the latest pool whenever deps change. */
  useEffect(() => {
    const start = (latestCurrentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    setLatestPageItems(allLatestMedia.slice(start, end));
  }, [allLatestMedia, latestCurrentPage, itemsPerPage]);

  const totalLatestPages = Math.ceil(
    Math.max(1, totalLatestItems) / Math.max(1, itemsPerPage),
  );

  const handleLatestPageChange = (page: number) => {
    setLatestCurrentPage(page);
  };

  /* --------------------------------- RENDER -------------------------------- */

  return (
    <div className='space-y-10 md:space-y-16'>
      {/* Featured Media */}
      <section>
        <SectionHeader
          icon={Star}
          type='media'
          viewAllHref='/content-hub/medias/featured'
        >
          Featured Media
        </SectionHeader>

        {isLoading.featured ? (
          <MediaCardSkeleton variant='hero' />
        ) : featured ? (
          <MediaCard
            variant='hero'
            media={featured}
            onWatchClick={onWatchClick}
          />
        ) : (
          <p className='py-10 text-center text-muted-foreground'>
            No featured media available.
          </p>
        )}
      </section>

      {/* Trending Media */}
      <section>
        <SectionHeader
          icon={TrendingUp}
          type='media'
          viewAllHref='/content-hub/medias/trending'
        >
          Trending Media
        </SectionHeader>

        {isLoading.trending ? (
          <div className='flex space-x-4 overflow-hidden pb-1 md:space-x-6'>
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className='w-[300px] flex-none sm:w-[320px] md:w-[340px]'
              >
                <MediaCardSkeleton variant='small' />
              </div>
            ))}
          </div>
        ) : trending.length > 0 ? (
          <ContentCarousel
            items={trending.map((m) => ({
              variant: 'small' as const,
              media: m,
            }))}
            itemClassName='basis-full px-2 sm:basis-1/2 md:basis-1/2 md:px-4 lg:basis-1/3 xl:basis-1/4'
            opts={{ align: 'start', loop: trending.length > 4 }}
          >
            {(cfg) => (
              <MediaCard
                variant={cfg.variant}
                media={cfg.media}
                onWatchClick={onWatchClick}
              />
            )}
          </ContentCarousel>
        ) : (
          <p className='py-10 text-center text-muted-foreground'>
            No trending media yet.
          </p>
        )}
      </section>

      {/* Latest Media */}
      <section>
        <SectionHeader icon={ListVideo} type='media'>
          Latest Media
        </SectionHeader>

        <div className='grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3'>
          {isLoading.latest ? (
            Array.from({ length: itemsPerPage }).map((_, i) => (
              <MediaCardSkeleton key={i} variant='medium' />
            ))
          ) : latestPageItems.length > 0 ? (
            latestPageItems.map((m) => (
              <MediaCard
                key={m.id}
                variant='medium'
                media={m}
                className='h-full'
                onWatchClick={onWatchClick}
              />
            ))
          ) : (
            <p className='col-span-full py-10 text-center text-muted-foreground'>
              No latest media available.
            </p>
          )}
        </div>

        {!isLoading.latest && totalLatestPages > 1 && (
          <ContentPagination
            currentPage={latestCurrentPage}
            totalPages={totalLatestPages}
            onPageChange={handleLatestPageChange}
            className='mt-10'
          />
        )}
      </section>
    </div>
  );
};
