// components/content-hub/sections/NewsLayout.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Newspaper, Flame, ListChecks } from 'lucide-react';

import { SectionHeader } from '@/components/content-hub/page/SectionHeader';
import { ContentPagination } from '../page/ContentPagination';
import { ContentCarousel } from '../page/ContentCarousel';

import NewsCard, {
  NewsCardSkeleton,
  type NewsCardProps,
} from '@/components/content-hub/card/NewsCard';

import { type NewsArticle } from '@/lib/schemas/content-hub/News';
import { contentApi } from '@/lib/api';

/* ============================================================================
 * Adapter: API → NewsCard article
 * ----------------------------------------------------------------------------
 * Keep the card presentation decoupled from API response shapes by mapping
 * here. This prevents the card from needing to know server field names.
 * ========================================================================== */

/** Narrow a `NewsArticle` to the exact shape expected by `NewsCard`. */
const toArticle = (a: NewsArticle): NewsCardProps['article'] => ({
  id: a.id,
  date: a.date,
  title: a.title,
  summary: a.summary,
  tags: a.tags,
  heroImage: a.heroImage
    ? { url: a.heroImage.url, alt: a.heroImage.alt }
    : undefined,
});

/* ============================================================================
 * Component
 * ----------------------------------------------------------------------------
 * NewsLayout
 *
 * Sections:
 *  - Top Stories       : single hero card (first item from `topStories`)
 *  - Editor’s Pick     : carousel of small cards
 *  - Latest Updates    : paginated grid of medium cards (6 per page)
 *
 * Data strategy:
 *  - Accept optional `initial*` props (for SSR/ISR hydration).
 *  - Hydrate missing sections client-side via `contentApi` (once).
 *  - Keep mapping local to avoid coupling cards to API response shapes.
 * ========================================================================== */

export const NewsLayout: React.FC<{
  initialTopStories?: NewsArticle[];
  initialEditorsPicks?: NewsArticle[];
  initialLatest?: NewsArticle[];
}> = ({
  initialTopStories = [],
  initialEditorsPicks = [],
  initialLatest = [],
}) => {
  const router = useRouter();

  /* --------------------------------- STATE --------------------------------- */

  // Top Stories (limit to 3; hero uses index 0)
  const [topStories, setTopStories] = useState<NewsArticle[]>(
    initialTopStories.slice(0, 3),
  );
  const [isLoadingTop, setIsLoadingTop] = useState(topStories.length === 0);

  // Editor’s Picks (carousel)
  const [editorsPicks, setEditorsPicks] =
    useState<NewsArticle[]>(initialEditorsPicks);
  const [isLoadingEditor, setIsLoadingEditor] = useState(
    editorsPicks.length === 0,
  );

  // Latest (paginated grid)
  const [allLatest, setAllLatest] = useState<NewsArticle[]>(initialLatest);
  const [isLoadingLatest, setIsLoadingLatest] = useState(
    allLatest.length === 0,
  );

  // Pagination for Latest
  const [latestCurrentPage, setLatestCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const latestPageItems = useMemo(() => {
    const start = (latestCurrentPage - 1) * itemsPerPage;
    return allLatest.slice(start, start + itemsPerPage);
  }, [latestCurrentPage, allLatest]);

  const totalLatestPages = Math.max(
    1,
    Math.ceil(allLatest.length / itemsPerPage),
  );

  /* -------------------------------- HANDLERS -------------------------------- */

  /** Route to a specific news detail page. */
  const goToNews = (id: string) => {
    router.push(`/content-hub/news/${encodeURIComponent(id)}`);
  };

  /* --------------------------------- EFFECTS -------------------------------- */

  // Top Stories
  useEffect(() => {
    let cancelled = false;
    if (topStories.length > 0) return;

    setIsLoadingTop(true);
    contentApi
      .getTopNews(3)
      .then((items) => {
        if (!cancelled) setTopStories(items.slice(0, 3));
      })
      .catch((err: unknown) => console.error('TopNews error:', err))
      .finally(() => {
        if (!cancelled) setIsLoadingTop(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  // Editor's Picks
  useEffect(() => {
    let cancelled = false;
    if (editorsPicks.length > 0) return;

    setIsLoadingEditor(true);
    contentApi
      .getEditorsPickNews(20)
      .then((items) => {
        if (!cancelled) setEditorsPicks(items);
      })
      .catch((err: unknown) => console.error('EditorsPick error:', err))
      .finally(() => {
        if (!cancelled) setIsLoadingEditor(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Latest
  useEffect(() => {
    let cancelled = false;
    if (allLatest.length > 0) return;

    setIsLoadingLatest(true);
    contentApi
      .getLatestNewsCH(60)
      .then((items) => {
        if (!cancelled) setAllLatest(items);
      })
      .catch((err: unknown) => console.error('LatestNews error:', err))
      .finally(() => {
        if (!cancelled) setIsLoadingLatest(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --------------------------------- RENDER -------------------------------- */

  return (
    <>
      {/* Top Stories */}
      <section className='mb-10 md:mb-12'>
        <SectionHeader icon={Newspaper} type='news'>
          Top Stories
        </SectionHeader>

        <div>
          {isLoadingTop ? (
            <NewsCardSkeleton />
          ) : topStories[0] ? (
            <NewsCard
              size='hero'
              article={toArticle(topStories[0])}
              className='size-full'
              onReadMoreClick={goToNews}
            />
          ) : null}
        </div>
      </section>

      {/* Editor’s Pick */}
      <section className='mb-10 md:mb-12'>
        <SectionHeader icon={Flame} type='news'>
          Editor&apos;s Pick
        </SectionHeader>

        {isLoadingEditor ? (
          <div className='flex space-x-4 overflow-hidden pb-1 md:space-x-6'>
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={`ep-skeleton-${i}`}
                className='w-[280px] flex-none sm:w-[300px] md:w-[320px]'
              >
                <NewsCardSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <ContentCarousel
            items={editorsPicks}
            opts={{ align: 'start', loop: editorsPicks.length > 3 }}
            itemClassName='basis-full sm:basis-full md:basis-1/2 md:px-4 lg:basis-1/2 xl:basis-1/2'
          >
            {(article, idx) => (
              <NewsCard
                key={idx}
                size='small'
                article={toArticle(article)}
                className='size-full'
                onReadMoreClick={goToNews}
              />
            )}
          </ContentCarousel>
        )}
      </section>

      {/* Latest */}
      <section>
        <SectionHeader icon={ListChecks} type='news'>
          Latest Industry Update
        </SectionHeader>

        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {isLoadingLatest
            ? Array.from({ length: itemsPerPage }, (_, i) => (
                <NewsCardSkeleton
                  key={`latest-skeleton-${i}`}
                  className='h-full'
                />
              ))
            : latestPageItems.map((article) => (
                <NewsCard
                  key={article.id}
                  size='medium'
                  article={toArticle(article)}
                  className='h-full'
                  onReadMoreClick={goToNews}
                />
              ))}
        </div>

        {!isLoadingLatest && totalLatestPages > 1 && (
          <ContentPagination
            currentPage={latestCurrentPage}
            totalPages={totalLatestPages}
            onPageChange={setLatestCurrentPage}
            className='mt-10'
          />
        )}
      </section>
    </>
  );
};
