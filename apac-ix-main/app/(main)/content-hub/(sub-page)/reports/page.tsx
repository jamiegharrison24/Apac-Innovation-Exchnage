/**
 * Reports listing page (server component)
 *
 * Fetches Featured, Most Downloaded, and Latest reports and renders them via
 * the presentational `ReportsLayout`.
 */
import { ReportsLayout } from '@/components/content-hub/sections/ReportLayout';
import { contentApi } from '@/lib/api';
import type { Metadata } from 'next';

// Always fetch fresh reports
export const dynamic = 'force-dynamic';

/** Metadata for the Reports listing page. */
export function generateMetadata(): Metadata {
  const title = 'Reports | Content Hub';
  const description =
    'Explore research reports, key findings, and insights across the APAC Innovation Exchange.';
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** Server component: loads initial datasets for the reports layout. */
export default async function Page() {
  const [featured, mostDownloaded, latest] = await Promise.all([
    contentApi.getFeaturedReports(1).catch(() => []),
    contentApi.getMostDownloadedReports(12).catch(() => []),
    contentApi.getAllReports(120).catch(() => []),
  ]);

  return (
    <ReportsLayout
      initialFeatured={featured[0] ?? null}
      initialMostDownloaded={mostDownloaded}
      initialLatest={latest}
    />
  );
}
