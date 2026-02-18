// components/content-hub/card/ReportCard.tsx
'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { cn } from '@/lib/utils/ui';
import { BaseCardLayout } from '@/components/content-hub/card/card-components/ContentCardRootLayout';
import {
  cardInfoSlotInternalLayoutVariants,
  cardFooterVariants,
  cardTitleVariants,
  dateVariants,
  titleBlockMinHeightVariants,
  descriptionBlockMinHeightVariants,
  descriptionVariants,
} from '@/components/content-hub/card/card-components/ContentLayout';
import { ContentButton } from '@/components/content-hub/card/card-components/ContentButtons';
import { PillTag } from '@/components/ui/custom/PillTags';
import { Download, ExternalLink } from 'lucide-react';

/** Card sizes exposed to callers (hero replaces legacy "large"). */
export type ReportCardSize = 'small' | 'medium' | 'hero';
type TextVariantSize = 'small' | 'medium' | 'large' | 'xl';

export interface ReportCardProps {
  id: string | number;
  imageUrl: string;
  imageAlt?: string;
  category: string;
  date: string;
  title: string;
  description: string;
  publishedDate?: string;
  reportLength?: string;
  authors?: string[];
  formatTypes?: string[];
  href?: string;
  downloadUrl?: string;
  size?: ReportCardSize;
  className?: string;
  onDownloadClick?: (id: string | number) => void;
  onPreviewClick?: (id: string | number) => void;
}

/** Skeletons for loading states (hero/medium/small). */
export function ReportCardSkeleton({
  size,
  className,
}: {
  size?: ReportCardSize;
  className?: string;
}) {
  if (size === 'hero') {
    return (
      <div
        className={cn(
          'flex animate-pulse flex-col overflow-hidden rounded-xl bg-muted/30 dark:bg-neutral-800/50 md:flex-row',
          className,
        )}
      >
        <div className='aspect-[16/9] w-full bg-muted/40 dark:bg-neutral-700/60 md:aspect-auto md:w-2/5' />
        <div className='flex grow flex-col space-y-3 p-4'>
          <div className='h-4 w-1/4 rounded bg-muted/40 dark:bg-neutral-700/60' />
          <div className='h-5 w-3/4 rounded bg-muted/40 dark:bg-neutral-700/60' />
        </div>
      </div>
    );
  }

  if (size === 'small') {
    return (
      <div
        className={cn(
          'flex h-full animate-pulse flex-row overflow-hidden rounded-xl bg-muted/30 dark:bg-neutral-800/50',
          className,
        )}
      >
        <div className='w-1/3 bg-muted/40 dark:bg-neutral-700/60' />
        <div className='flex w-2/3 grow flex-col space-y-2 p-3'>
          <div className='h-3 w-1/2 rounded bg-muted/40 dark:bg-neutral-700/60' />
          <div className='h-4 w-5/6 rounded bg-muted/40 dark:bg-neutral-700/60' />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex h-full animate-pulse flex-col overflow-hidden rounded-xl bg-muted/30 dark:bg-neutral-800/50',
        className,
      )}
    >
      <div className='aspect-[16/9] w-full bg-muted/40 dark:bg-neutral-700/60' />
      <div className='flex grow flex-col space-y-3 p-4'>
        <div className='h-3 w-1/4 rounded bg-muted/40 dark:bg-neutral-700/60' />
        <div className='h-4 w-3/4 rounded bg-muted/40 dark:bg-neutral-700/60' />
        <div className='mt-auto space-x-2 pt-3'>
          <div className='inline-block h-8 w-24 rounded bg-muted/40 dark:bg-neutral-700/60' />
        </div>
      </div>
    </div>
  );
}

/** Image element used in all layouts. */
const CardImage: React.FC<{
  imageUrl: string;
  altText: string;
  size: ReportCardSize;
}> = ({ imageUrl, altText, size }) => (
  <Image
    src={imageUrl}
    alt={altText}
    fill
    sizes='(max-width: 1024px) 100vw, 50vw'
    className='object-cover'
    priority={size !== 'small'}
  />
);

/** Map card size → ContentLayout text token (stable across breakpoints). */
function useTextSize(size: ReportCardSize = 'medium'): TextVariantSize {
  return useMemo<TextVariantSize>(() => {
    switch (size) {
      case 'hero':
        return 'xl';
      case 'medium':
        return 'large';
      case 'small':
      default:
        return 'medium';
    }
  }, [size]);
}

/** Right/Bottom information pane with metadata and CTAs. */
const ReportCardInfo: React.FC<{
  report: Omit<
    ReportCardProps,
    'className' | 'onDownloadClick' | 'onPreviewClick'
  >;
  handleDownload: () => void;
  handlePreview: () => void;
}> = ({ report, handleDownload, handlePreview }) => {
  const {
    size = 'medium',
    category,
    date,
    title,
    description,
    publishedDate,
    reportLength,
    authors,
    formatTypes,
  } = report;

  const textVariant = useTextSize(size);

  /** Optional meta grid shown only on hero for richer detail. */
  const MetadataGrid = () => (
    <div className='my-4 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-border py-3 text-sm text-muted-foreground'>
      {publishedDate && (
        <div>
          <span className='block font-medium text-foreground'>Published</span>
          <span>{publishedDate}</span>
        </div>
      )}
      {reportLength && (
        <div>
          <span className='block font-medium text-foreground'>Length</span>
          <span>{reportLength}</span>
        </div>
      )}
      {!!authors?.length && (
        <div>
          <span className='block font-medium text-foreground'>Authors</span>
          <span>{authors.join(', ')}</span>
        </div>
      )}
      {!!formatTypes?.length && (
        <div>
          <span className='block font-medium text-foreground'>Format</span>
          <span>{formatTypes.join(', ')}</span>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        cardInfoSlotInternalLayoutVariants({ size: textVariant }),
        'group',
      )}
    >
      <div className='flex flex-col'>
        {/* Category pill (consistent with other card families) */}
        {category && (
          <div className='mb-2'>
            <PillTag text={category} category='report' variant='secondary' />
          </div>
        )}

        {date && <p className={dateVariants({ size: textVariant })}>{date}</p>}

        <div
          className={cn(
            titleBlockMinHeightVariants({ size: textVariant }),
            'w-full',
          )}
        >
          <h3
            className={cn(
              cardTitleVariants({ size: textVariant }),
              'group-hover:text-blue-600',
            )}
          >
            {title}
          </h3>
        </div>

        <div
          className={descriptionBlockMinHeightVariants({ size: textVariant })}
        >
          <p className={descriptionVariants({ size: textVariant })}>
            {description}
          </p>
        </div>

        {size === 'hero' && <MetadataGrid />}
      </div>

      <div
        className={cn(
          cardFooterVariants({ size: textVariant }),
          'flex items-center justify-between gap-2',
        )}
      >
        <div className='flex flex-wrap items-center gap-2'>
          <ContentButton
            onClick={handlePreview}
            size='sm'
            icon={ExternalLink}
            colorScheme='text-white bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500'
            className='shadow-sm'
          >
            Preview
          </ContentButton>
          <ContentButton
            onClick={handleDownload}
            size='sm'
            icon={Download}
            variant='outline'
            colorScheme='border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground'
          >
            Download
          </ContentButton>
        </div>
      </div>
    </div>
  );
};

/** ReportCard: presentational component using BaseCardLayout for all sizes. */
export default function ReportCard(props: ReportCardProps) {
  const {
    id,
    imageUrl,
    imageAlt,
    title,
    href,
    downloadUrl,
    size = 'medium',
    className,
    onDownloadClick,
    onPreviewClick,
  } = props;

  const router = useRouter();

  /** Default preview handler falls back to router push if no external handler. */
  const handlePreview = () => {
    if (onPreviewClick) return onPreviewClick(id);
    const previewHref = href ?? `/content-hub/reports/${id}`;
    router.push(previewHref);
  };

  /** Default download handler opens a new tab if no external handler. */
  const handleDownload = () => {
    if (onDownloadClick) return onDownloadClick(id);
    if (downloadUrl) window.open(downloadUrl, '_blank', 'noopener,noreferrer');
  };

  const isHero = size === 'hero';
  const isRow = size === 'small';

  const cardClasses = cn(
    'transition-shadow duration-200 focus-within:shadow-md hover:-translate-y-0.5 hover:shadow-lg',
    className,
  );

  // Hero: row layout (image left, info right)
  if (isHero) {
    return (
      <BaseCardLayout
        layout='row'
        className={cn(
          'group overflow-hidden rounded-xl bg-white shadow-sm',
          'transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg',
          cardClasses,
        )}
        imageClassName={cn(
          'relative aspect-[16/9] w-full overflow-hidden rounded-t-xl',
          'md:aspect-auto md:w-auto md:basis-2/5 md:rounded-l-xl md:rounded-tr-none',
          'self-stretch',
        )}
        textClassName='flex w-full min-w-0 flex-1 flex-col'
        imageSlot={
          <CardImage
            imageUrl={imageUrl}
            altText={imageAlt ?? title}
            size={size}
          />
        }
        textSlot={
          <ReportCardInfo
            report={props}
            handleDownload={handleDownload}
            handlePreview={handlePreview}
          />
        }
      />
    );
  }

  // Small/Medium: row for small, column for medium
  const imageColumnClass = cn(
    'relative flex-none overflow-hidden',
    isRow && 'basis-1/3 self-stretch rounded-l-xl',
  );

  return (
    <BaseCardLayout
      layout={isRow ? 'row' : 'col'}
      className={cardClasses}
      imageClassName={imageColumnClass}
      textClassName='flex w-full min-w-0 flex-1 flex-col'
      imageSlot={
        size === 'medium' ? (
          <div className='relative aspect-[16/9] w-full overflow-hidden rounded-t-xl'>
            <CardImage
              imageUrl={imageUrl}
              altText={imageAlt ?? title}
              size={size}
            />
          </div>
        ) : (
          <CardImage
            imageUrl={imageUrl}
            altText={imageAlt ?? title}
            size={size}
          />
        )
      }
      textSlot={
        <ReportCardInfo
          report={props}
          handleDownload={handleDownload}
          handlePreview={handlePreview}
        />
      }
    />
  );
}
