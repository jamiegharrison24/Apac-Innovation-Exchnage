// components/content-hub/sections/HomeLayout.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  User,
  TrendingUp,
  Newspaper,
  FileText,
  CalendarDays,
  ListVideo,
} from 'lucide-react';

import HomeCard from '@/components/content-hub/card/HomeCard';
import type { HomeCardProps } from '@/lib/schemas/content-hub/Home';
import { SectionHeader } from '@/components/content-hub/page/SectionHeader';
import { ContentCarousel } from '@/components/content-hub/page/ContentCarousel';

import type { NewsArticle } from '@/lib/schemas/content-hub/News';
import type { Report } from '@/lib/schemas/content-hub/Reports';
import type { Event as CHEvent } from '@/lib/schemas/content-hub/Events';
import type { MediaCardItem } from '@/lib/schemas/content-hub/Medias';
import { contentApi } from '@/lib/api';

/* ============================================================================
 * Helpers
 * ========================================================================== */

/**
 * Return a shallow-shuffled copy of an array.
 * Pure helper; used to randomize “personalized” and “trending” pools.
 */
function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Format an event start time as AU local time (HH:MM).
 * If parsing fails, returns an empty string.
 */
function formatEventTime(start?: string, tz?: string): string {
  if (!start) return '';
  try {
    return new Intl.DateTimeFormat('en-AU', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: tz || 'UTC',
    }).format(new Date(String(start)));
  } catch {
    return '';
  }
}

/** Narrow props passed to HomeCard from this page component. */
type HomeCardData = Omit<HomeCardProps, 'size'>;

/* ============================================================================
 * Mappers: API → HomeCardData
 * ========================================================================== */

const toHomeNews = (a: NewsArticle): HomeCardData => ({
  variant: 'news',
  content: {
    id: a.id,
    title: a.title,
    excerpt: a.summary ?? '',
    publishDate: a.date,
    imageUrl: a.heroImage?.url ?? '',
    imageAlt: a.heroImage?.alt ?? a.title,
    href: `/content-hub/news/${a.id}`,
  },
});

const toHomeReport = (r: Report): HomeCardData => ({
  variant: 'report',
  content: {
    id: r.id,
    title: r.title,
    excerpt: r.summary,
    publishDate: r.date,
    imageUrl: r.coverImage ?? '',
    imageAlt: `${r.title} — cover`,
    href: `/content-hub/reports/${r.id}`,
  },
});

const toHomeEvent = (e: CHEvent): HomeCardData => ({
  variant: 'event',
  content: {
    id: e.id,
    title: e.title,
    excerpt: e.summary,
    publishDate: e.schedule?.start ?? '',
    imageUrl: e.imageUrl ?? '',
    imageAlt: e.title,
    href: `/content-hub/events/${e.id}`,
    location: e.location?.display ?? '',
    time: formatEventTime(e.schedule?.start, e.schedule?.timeZone ?? undefined),
  },
});

const toHomeMedia = (m: MediaCardItem): HomeCardData => ({
  variant: 'media',
  content: {
    id: m.id,
    title: m.title,
    excerpt: m.description,
    publishDate: (m as unknown as { publishedAt?: string }).publishedAt ?? '',
    imageUrl:
      typeof m.thumbnail === 'string' ? m.thumbnail : (m.thumbnail?.url ?? ''),
    imageAlt: m.title,
    href: `/content-hub/medias/${m.id}`,
    duration: m.duration,
  },
});

/* ============================================================================
 * Layout constants (kept identical to current UI)
 * ========================================================================== */

const CAROUSEL_ITEM_CLASS = {
  medium4up:
    'basis-full sm:basis-1/2 md:basis-1/2 md:px-4 lg:basis-1/4 xl:basis-1/4 2xl:basis-1/4',
  compact3up:
    'basis-full sm:basis-full md:basis-1/2 lg:basis-1/3 xl:basis-1/3 md:px-4',
} as const;

/* ============================================================================
 * Component
 * ========================================================================== */

/**
 * HomeLayout
 *
 * Renders the Content Hub landing sections:
 * - Personalized (heterogeneous pool) → medium cards in a carousel
 * - Trending (heterogeneous pool)     → small cards in a carousel
 * - Latest News/Reports/Events/Media  → compact cards in carousels
 *
 * Data strategy:
 * - Uses any `initial*` props when provided.
 * - Falls back to client-side fetch-once to hydrate missing pools.
 * - All mapping is done locally to keep HomeCard coupling minimal.
 */
export const HomeLayout: React.FC<{
  initialPersonalized?: {
    news?: NewsArticle[];
    reports?: Report[];
    events?: CHEvent[];
    medias?: MediaCardItem[];
  };
  initialTrending?: {
    news?: NewsArticle[];
    reports?: Report[];
    events?: CHEvent[];
    medias?: MediaCardItem[];
  };
  initialLatestNews?: NewsArticle[];
  initialLatestReports?: Report[];
  initialUpcomingEvents?: CHEvent[];
  initialLatestMedias?: MediaCardItem[];
}> = ({
  initialPersonalized,
  initialTrending,
  initialLatestNews = [],
  initialLatestReports = [],
  initialUpcomingEvents = [],
  initialLatestMedias = [],
}) => {
  // Personalized and trending are heterogenous pools rendered in carousels
  const [personalized, setPersonalized] = useState<HomeCardData[]>(() => {
    if (!initialPersonalized) return [];
    const pool: HomeCardData[] = [
      ...(initialPersonalized.news ?? []).map(toHomeNews),
      ...(initialPersonalized.reports ?? []).map(toHomeReport),
      ...(initialPersonalized.events ?? []).map(toHomeEvent),
      ...(initialPersonalized.medias ?? []).map(toHomeMedia),
    ];
    return shuffle(pool);
  });

  const [trending, setTrending] = useState<HomeCardData[]>(() => {
    if (!initialTrending) return [];
    const pool: HomeCardData[] = [
      ...(initialTrending.news ?? []).map(toHomeNews),
      ...(initialTrending.reports ?? []).map(toHomeReport),
      ...(initialTrending.events ?? []).map(toHomeEvent),
      ...(initialTrending.medias ?? []).map(toHomeMedia),
    ];
    return shuffle(pool);
  });

  // Latest rows keep original API types and map on render
  const [latestNews, setLatestNews] =
    useState<NewsArticle[]>(initialLatestNews);
  const [latestReports, setLatestReports] =
    useState<Report[]>(initialLatestReports);
  const [upcomingEvents, setUpcomingEvents] = useState<CHEvent[]>(
    initialUpcomingEvents,
  );
  const [latestMedias, setLatestMedias] =
    useState<MediaCardItem[]>(initialLatestMedias);

  // Fetch any missing datasets on mount (client-side safety net)
  useEffect(() => {
    let cancelled = false;

    const loadPersonalized = async () => {
      if (personalized.length > 0) return;
      const [news5, reports5, events5, medias5] = await Promise.all([
        contentApi.getLatestNewsCH(5).catch(() => [] as NewsArticle[]),
        contentApi.getAllReports(5).catch(() => [] as Report[]),
        contentApi.getLatestEvents(5).catch(() => [] as CHEvent[]),
        contentApi.getLatestMedias(5).catch(() => [] as MediaCardItem[]),
      ]);
      if (cancelled) return;
      const pool: HomeCardData[] = [
        ...news5.map(toHomeNews),
        ...reports5.map(toHomeReport),
        ...events5.map(toHomeEvent),
        ...medias5.map(toHomeMedia),
      ];
      setPersonalized(shuffle(pool));
    };

    const loadTrending = async () => {
      if (trending.length > 0) return;
      const [editors5, mostDownloaded5, featuredEvents5, trendingMedias5] =
        await Promise.all([
          contentApi.getEditorsPickNews(5).catch(() => [] as NewsArticle[]),
          contentApi.getMostDownloadedReports(5).catch(() => [] as Report[]),
          contentApi.getFeaturedEvents(5).catch(() => [] as CHEvent[]),
          contentApi.getTrendingMedias(5).catch(() => [] as MediaCardItem[]),
        ]);
      if (cancelled) return;
      const pool: HomeCardData[] = [
        ...editors5.map(toHomeNews),
        ...mostDownloaded5.map(toHomeReport),
        ...featuredEvents5.map(toHomeEvent),
        ...trendingMedias5.map(toHomeMedia),
      ];
      setTrending(shuffle(pool));
    };

    const loadLatestRows = async () => {
      const promises: Promise<void>[] = [];

      if (latestNews.length === 0)
        promises.push(
          contentApi
            .getLatestNewsCH(6)
            .then((rows) => void (!cancelled && setLatestNews(rows)))
            .catch(() => void 0),
        );
      if (latestReports.length === 0)
        promises.push(
          contentApi
            .getAllReports(6)
            .then((rows) => void (!cancelled && setLatestReports(rows)))
            .catch(() => void 0),
        );
      if (upcomingEvents.length === 0)
        promises.push(
          contentApi
            .getLatestEvents(6)
            .then((rows) => void (!cancelled && setUpcomingEvents(rows)))
            .catch(() => void 0),
        );
      if (latestMedias.length === 0)
        promises.push(
          contentApi
            .getLatestMedias(6)
            .then((rows) => void (!cancelled && setLatestMedias(rows)))
            .catch(() => void 0),
        );

      await Promise.all(promises);
    };

    void loadPersonalized();
    void loadTrending();
    void loadLatestRows();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  /* --------------------------------- Render -------------------------------- */

  return (
    <div className='space-y-10 md:space-y-12'>
      {/* Personalized → MEDIUM; 4-up from lg+ */}
      <section>
        <SectionHeader icon={User}>Personalized For You</SectionHeader>
        <ContentCarousel
          items={personalized}
          opts={{ align: 'start', loop: personalized.length > 4 }}
          itemClassName={CAROUSEL_ITEM_CLASS.medium4up}
        >
          {(p) => <HomeCard key={`pfy-${p.content.id}`} {...p} size='medium' />}
        </ContentCarousel>
      </section>

      {/* Trending → SMALL; 4-up from lg+ */}
      <section>
        <SectionHeader icon={TrendingUp}>Trending</SectionHeader>
        <ContentCarousel
          items={trending}
          opts={{ align: 'start', loop: trending.length > 4 }}
          itemClassName={CAROUSEL_ITEM_CLASS.medium4up}
        >
          {(p) => (
            <Link
              key={`tr-${p.content.id}`}
              href={p.content.href}
              className='block'
            >
              <HomeCard {...p} size='small' />
            </Link>
          )}
        </ContentCarousel>
      </section>

      {/* Latest rows → COMPACT; 3-up from lg+ */}
      <section>
        <SectionHeader icon={Newspaper} type='news'>
          Latest News
        </SectionHeader>
        <ContentCarousel
          items={latestNews}
          opts={{ align: 'start', loop: latestNews.length > 3 }}
          itemClassName={CAROUSEL_ITEM_CLASS.compact3up}
        >
          {(a) => (
            <Link
              key={`ln-${a.id}`}
              href={`/content-hub/news/${a.id}`}
              className='block'
            >
              <HomeCard {...toHomeNews(a)} size='compact' />
            </Link>
          )}
        </ContentCarousel>
      </section>

      <section>
        <SectionHeader icon={FileText} type='report'>
          Latest Reports
        </SectionHeader>
        <ContentCarousel
          items={latestReports}
          opts={{ align: 'start', loop: latestReports.length > 3 }}
          itemClassName={CAROUSEL_ITEM_CLASS.compact3up}
        >
          {(r) => (
            <Link
              key={`lr-${r.id}`}
              href={`/content-hub/reports/${r.id}`}
              className='block'
            >
              <HomeCard {...toHomeReport(r)} size='compact' />
            </Link>
          )}
        </ContentCarousel>
      </section>

      <section>
        <SectionHeader icon={CalendarDays} type='event'>
          Upcoming Events
        </SectionHeader>
        <ContentCarousel
          items={upcomingEvents}
          opts={{ align: 'start', loop: upcomingEvents.length > 3 }}
          itemClassName={CAROUSEL_ITEM_CLASS.compact3up}
        >
          {(e) => (
            <Link
              key={`ue-${e.id}`}
              href={`/content-hub/events/${e.id}`}
              className='block'
            >
              <HomeCard {...toHomeEvent(e)} size='compact' />
            </Link>
          )}
        </ContentCarousel>
      </section>

      <section>
        <SectionHeader icon={ListVideo} type='media'>
          Latest Media
        </SectionHeader>
        <ContentCarousel
          items={latestMedias}
          opts={{ align: 'start', loop: latestMedias.length > 3 }}
          itemClassName={CAROUSEL_ITEM_CLASS.compact3up}
        >
          {(m) => (
            <Link
              key={`lm-${m.id}`}
              href={`/content-hub/medias/${m.id}`}
              className='block'
            >
              <HomeCard {...toHomeMedia(m)} size='compact' />
            </Link>
          )}
        </ContentCarousel>
      </section>
    </div>
  );
};
