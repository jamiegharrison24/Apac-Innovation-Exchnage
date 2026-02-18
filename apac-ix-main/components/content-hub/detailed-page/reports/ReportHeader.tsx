// components/reports/ReportHeader.tsx

/*
 * Displays the report header with title, metadata, authors, and a download button.
 * Keeps subtle entrance animation and condensed header variant.
 */
'use client';

import { cn } from '@/lib/utils/ui';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import ReportMeta from '@/components/content-hub/detailed-page/reports/ReportMeta';
import { motion } from 'framer-motion';
import type { Report } from '@/lib/schemas/content-hub/Reports';

interface ReportHeaderProps {
  report: Report;
  className?: string;
  isCondensed?: boolean;
}

// Animation variants
const fadeIn = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function ReportHeader({
  report,
  className,
  isCondensed = false, // condensed header display
}: ReportHeaderProps) {
  const onDownload = () => {
    if (report.downloadUrl) {
      window.open(report.downloadUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      initial='hidden'
      animate='visible'
      variants={fadeIn}
      className={cn(
        'mb-8 rounded-lg bg-white shadow-md transition-shadow duration-300 hover:shadow-lg',
        className,
      )}
    >
      <div className={cn('p-6', isCondensed ? 'px-6 py-3' : '')}>
        <div
          className={cn(
            'flex',
            isCondensed
              ? 'flex-row items-center justify-between'
              : 'flex-col gap-4 md:flex-row md:items-start md:justify-between',
          )}
        >
          <div className={isCondensed ? 'flex-1' : ''}>
            <ReportMeta
              title={report.title}
              summary={report.summary}
              date={report.date}
              formattedDate={report.formattedDate}
              authors={report.authors}
              pageCount={report.pageCount}
              category={report.category.name}
              isCondensed={isCondensed}
              authorSize={isCondensed ? 'sm' : 'md'}
            />
          </div>

          <motion.div className='flex shrink-0 gap-2'>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant={isCondensed ? 'outline' : 'default'}
                size='sm'
                className={cn(
                  'whitespace-nowrap transition-all',
                  !isCondensed &&
                    'bg-blue-600 shadow-sm hover:bg-blue-700 hover:shadow',
                )}
                onClick={onDownload}
                disabled={!report.downloadUrl}
                aria-disabled={!report.downloadUrl}
                aria-label='Download report'
                title={
                  report.downloadUrl
                    ? 'Download report'
                    : 'Download unavailable'
                }
              >
                <Download className='mr-2 size-4' />
                <span
                  className={cn(!isCondensed ? 'hidden sm:inline' : 'hidden')}
                >
                  Download Report
                </span>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
