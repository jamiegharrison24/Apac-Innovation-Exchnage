// app/content-hub/reports/[id]/page.tsx

/**
 * Report detail page (server component)
 *
 * Streams the report UI under Suspense with a skeleton fallback. Data is
 * fetched and validated via `contentApi` (Zod inside API layer). Authors are
 * provided inline with the report data.
 */

import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import ReportHeader from '@/components/content-hub/detailed-page/reports/ReportHeader';
import ReportSidebar from '@/components/content-hub/detailed-page/reports/ReportSidebar';
import ReportContent from '@/components/content-hub/detailed-page/reports/ReportContent';
import { ReportSkeleton } from '@/components/content-hub/detailed-page/reports/ReportSkeleton';

import { type Report } from '@/lib/schemas/content-hub/Reports';
import { contentApi } from '@/lib/api';

// Always fetch fresh (adjust if you enable ISR)
export const dynamic = 'force-dynamic';

/**
 * Page wrapper: non-async. Streams async inner content under Suspense.
 */

export default function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ReportSkeleton />}>
      <ReportContentPage params={params} />
    </Suspense>
  );
}

/**
 * Server content for the Report detail page.
 * Fetches data, handles 404/notFound(), and renders the layout.
 */
async function ReportContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // ✅ await before using
  const { id } = await params;
  let report: Report | null = null;
  try {
    report = await contentApi.getReportById(id);
  } catch (e) {
    if (
      e instanceof Error &&
      (e.message.includes('404') ||
        e.message.includes('Invalid report payload'))
    ) {
      notFound();
    }
    throw e;
  }

  return (
    <div className='flex min-h-screen flex-col'>
      <main className='container mx-auto max-w-7xl px-4 py-6'>
        <DynamicBreadcrumb currentLabel={report.title} />

        {/* Header: title, authors (inline), actions, meta */}
        <ReportHeader report={report} />

        <div className='flex flex-col gap-6 md:flex-row'>
          {/* Sidebar: ToC + stats + tags */}
          <ReportSidebar
            sections={report.sections}
            stats={report.stats}
            tags={report.tags}
            className='order-2 md:order-1'
          />

          {/* Body */}
          <div className='order-1 flex-1 md:order-2'>
            <ReportContent sections={report.sections} className='mb-8' />
          </div>
        </div>
      </main>
    </div>
  );
}

// Data fetching and validation are centralized in lib/api.ts

/** SEO metadata for Report detail derived from the report payload. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const report = await contentApi.getReportById(id);
    const title = report.title;
    const description = report.summary;
    const image = report.coverImage;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'article',
        images: image ? [image] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: 'Report', description: 'Report details' };
  }
}
