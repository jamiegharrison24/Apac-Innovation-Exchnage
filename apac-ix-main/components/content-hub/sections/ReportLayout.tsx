// components/content-hub/sections/ReportsLayout.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Star, Download, ListChecks } from 'lucide-react';
import ReportCard, {
  ReportCardSkeleton,
  type ReportCardProps,
} from '../card/ReportCard';
import { SectionHeader } from '../page/SectionHeader';
import { ContentPagination } from '../page/ContentPagination';
import { ContentCarousel } from '../page/ContentCarousel';

import { type Report } from '@/lib/schemas/content-hub/Reports';
import { contentApi } from '@/lib/api';

/* ============================================================================
 * Mappers (pure)
 * ========================================================================== */

/** Format an ISO date string as "Month YYYY"; falls back to the raw string. */
function formatMonthYear(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
    });
  } catch {
    return iso;
  }
}

/** Convert a Report (API shape) → ReportCardProps (UI shape), with size. */
function toReportCard(
  r: Report,
  size: ReportCardProps['size'],
): ReportCardProps {
  return {
    id: r.id,
    imageUrl: r.coverImage ?? '',
    imageAlt: `${r.title} — cover`,
    category: r.category?.name ?? 'Uncategorized',
    date: formatMonthYear(r.date),
    title: r.title,
    description: r.summary,
    publishedDate: formatMonthYear(r.date),
    reportLength: `${r.pageCount} Pages`,
    authors: r.authors?.map((a) => a.name) ?? [],
    size,
    href: `/content-hub/reports/${r.id}`,
    downloadUrl: r.downloadUrl ?? undefined,
  };
}

/* ============================================================================
 * Component
 * ----------------------------------------------------------------------------
 * ReportsLayout
 *
 * Sections:
 *  - Featured Report     : single hero card (or skeleton/empty state)
 *  - Most Downloaded     : carousel of small cards
 *  - Latest Reports      : paginated grid of medium cards
 *
 * Data strategy:
 *  - Accepts `initial*` props for hydration.
 *  - Fetches any missing pools client-side via `contentApi`.
 *  - Mapping stays local to avoid coupling cards to API response shapes.
 * ========================================================================== */

export const ReportsLayout: React.FC<{
  initialFeatured?: Report | null;
  initialMostDownloaded?: Report[];
  initialLatest?: Report[];
}> = ({
  initialFeatured = null,
  initialMostDownloaded = [],
  initialLatest = [],
}) => {
  /* --------------------------------- STATE --------------------------------- */

  // Featured (single hero)
  const [featuredReport, setFeaturedReport] = useState<ReportCardProps | null>(
    initialFeatured ? toReportCard(initialFeatured, 'hero') : null,
  );
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(!initialFeatured);

  // Most Downloaded (carousel of small)
  const [mostDownloaded, setMostDownloaded] = useState<ReportCardProps[]>(
    initialMostDownloaded.map((r) => toReportCard(r, 'small')),
  );
  const [isLoadingMostDownloaded, setIsLoadingMostDownloaded] = useState(
    initialMostDownloaded.length === 0,
  );

  // Latest (full pool; paginated to medium cards)
  const [allLatest, setAllLatest] = useState<Report[]>(initialLatest);
  const [isLoadingLatest, setIsLoadingLatest] = useState(
    initialLatest.length === 0,
  );

  // Pagination (Latest)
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

  /* --------------------------------- FETCH --------------------------------- */

  // Featured
  useEffect(() => {
    if (featuredReport) return;
    let cancelled = false;
    setIsLoadingFeatured(true);

    contentApi
      .getFeaturedReports(1)
      .then((rows) => {
        if (!cancelled) {
          setFeaturedReport(rows?.[0] ? toReportCard(rows[0], 'hero') : null);
        }
      })
      .catch((e) => console.error('Failed to fetch featured report:', e))
      .finally(() => {
        if (!cancelled) setIsLoadingFeatured(false);
      });

    return () => {
      cancelled = true;
    };
  }, [featuredReport]);

  // Most Downloaded
  useEffect(() => {
    if (mostDownloaded.length > 0) return;
    let cancelled = false;
    setIsLoadingMostDownloaded(true);

    contentApi
      .getMostDownloadedReports(12)
      .then((rows) => {
        if (!cancelled)
          setMostDownloaded(rows.map((r) => toReportCard(r, 'small')));
      })
      .catch((e) =>
        console.error('Failed to fetch most downloaded reports:', e),
      )
      .finally(() => {
        if (!cancelled) setIsLoadingMostDownloaded(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mostDownloaded]);

  // Latest pool
  useEffect(() => {
    if (allLatest.length > 0) return;
    let cancelled = false;
    setIsLoadingLatest(true);

    contentApi
      .getAllReports(100)
      .then((rows) => {
        if (!cancelled) setAllLatest(rows);
      })
      .catch((e) => console.error('Failed to fetch latest reports:', e))
      .finally(() => {
        if (!cancelled) setIsLoadingLatest(false);
      });

    return () => {
      cancelled = true;
    };
  }, [allLatest]);

  /* --------------------------------- RENDER -------------------------------- */

  return (
    <div className='space-y-10 md:space-y-16'>
      {/* Featured Report */}
      <section>
        <SectionHeader
          icon={Star}
          viewAllHref='/reports/featured'
          type='report'
        >
          Featured Report
        </SectionHeader>

        {isLoadingFeatured ? (
          <ReportCardSkeleton size='hero' />
        ) : featuredReport ? (
          <ReportCard {...featuredReport} />
        ) : (
          <p className='py-10 text-center text-muted-foreground'>
            No featured report available.
          </p>
        )}
      </section>

      {/* Most Downloaded */}
      <section>
        <SectionHeader
          icon={Download}
          viewAllHref='/reports/most-downloaded'
          type='report'
        >
          Most Downloaded
        </SectionHeader>

        {isLoadingMostDownloaded ? (
          <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {Array.from({ length: 4 }).map((_, i) => (
              <ReportCardSkeleton key={i} size='small' />
            ))}
          </div>
        ) : mostDownloaded.length > 0 ? (
          <ContentCarousel
            items={mostDownloaded}
            opts={{ align: 'start', loop: mostDownloaded.length > 4 }}
            itemClassName='basis-full pl-4 sm:basis-full lg:basis-1/2 xl:basis-1/2'
          >
            {(report) => <ReportCard {...report} className='h-full' />}
          </ContentCarousel>
        ) : (
          <p className='py-10 text-center text-muted-foreground'>
            No reports in this section yet.
          </p>
        )}
      </section>

      {/* Latest Reports */}
      <section>
        <SectionHeader icon={ListChecks} type='report'>
          Latest Reports
        </SectionHeader>

        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {isLoadingLatest ? (
            Array.from({ length: itemsPerPage }).map((_, i) => (
              <ReportCardSkeleton key={i} size='medium' className='h-full' />
            ))
          ) : latestPageItems.length > 0 ? (
            latestPageItems.map((report) => (
              <ReportCard
                key={report.id}
                {...toReportCard(report, 'medium')}
                className='h-full'
              />
            ))
          ) : (
            <p className='col-span-full py-10 text-center text-muted-foreground'>
              No latest reports available.
            </p>
          )}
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
    </div>
  );
};
