// components/content-hub/card/NewsCard.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { FileText } from 'lucide-react';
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
import { ActionButton } from '@/components/content-hub/card/card-components/ContentButtons';
import { PillTag } from '@/components/ui/custom/PillTags';

/* ============================================================================
 * Types
 * ----------------------------------------------------------------------------
 * Card supports three visual sizes:
 *  - 'hero'   : row layout; large image column on the left
 *  - 'medium' : column layout; 16:9 image at the top
 *  - 'small'  : row layout; compact image on the left
 * ========================================================================== */

export type NewsCardSize = 'hero' | 'medium' | 'small';
type TextVariantSize = 'small' | 'medium' | 'large' | 'xl';

export interface NewsArticle {
  id: string;
  date: string;
  title: string;
  summary: string;
  tags?: string[];
  heroImage?: { url: string; alt?: string };
}

export interface NewsCardProps {
  /** Visual size of the card—controls layout & typography tokens. */
  size: NewsCardSize;
  /** News article payload. */
  article: NewsArticle;
  /** Optional extra class names for the outer card. */
  className?: string;
  /** Optional handler for the primary CTA (“Read More”). */
  onReadMoreClick?: (id: string) => void;
}

/* ============================================================================
 * Utilities (pure)
 * ========================================================================== */

/** Format an ISO date into a long “Month D, YYYY” label. */
const formatFullDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

/* ============================================================================
 * Breakpoint Hook (client-only)
 * ----------------------------------------------------------------------------
 * Used to select typography token sizes that match card size + viewport.
 * ========================================================================== */

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

function useBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('sm');

  useEffect(() => {
    const breakpoints = {
      sm: '(min-width: 640px)',
      md: '(min-width: 768px)',
      lg: '(min-width: 1024px)',
      xl: '(min-width: 1280px)',
    };

    const mediaQueries = {
      sm: window.matchMedia(breakpoints.sm),
      md: window.matchMedia(breakpoints.md),
      lg: window.matchMedia(breakpoints.lg),
      xl: window.matchMedia(breakpoints.xl),
    };

    const handleResize = () => {
      if (mediaQueries.xl.matches) setBreakpoint('xl');
      else if (mediaQueries.lg.matches) setBreakpoint('lg');
      else if (mediaQueries.md.matches) setBreakpoint('md');
      else setBreakpoint('sm');
    };

    handleResize();
    Object.values(mediaQueries).forEach((mq) =>
      mq.addEventListener('change', handleResize),
    );
    return () =>
      Object.values(mediaQueries).forEach((mq) =>
        mq.removeEventListener('change', handleResize),
      );
  }, []);

  return breakpoint;
}

/* ============================================================================
 * Skeleton Loader
 * ========================================================================== */

export function NewsCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-label='Loading news card'
      className={cn(
        'h-96 w-full animate-pulse rounded-xl bg-slate-200',
        className,
      )}
    />
  );
}

/* ============================================================================
 * Subcomponents (presentation-only)
 * ========================================================================== */

/** Image wrapper; renders a placeholder block if no image is provided. */
const CardImage: React.FC<{
  heroImage?: { url: string; alt?: string };
  title: string;
  size: NewsCardSize;
}> = ({ heroImage, title, size }) => {
  if (!heroImage?.url) {
    return <div className='size-full bg-slate-200 dark:bg-slate-700' />;
  }
  return (
    <Image
      src={heroImage.url}
      alt={heroImage.alt ?? title}
      fill
      sizes='(max-width: 1024px) 100vw, 50vw'
      className='object-cover'
      priority={size !== 'small'}
    />
  );
};

/** Right/Bottom info pane: date, title, optional summary & tags, CTA. */
const CardInfo: React.FC<{
  article: NewsArticle;
  size: NewsCardSize;
  onCta: () => void;
}> = ({ article, size, onCta }) => {
  const { date, title, summary, tags } = article;
  const breakpoint = useBreakpoint();

  // Map size + viewport → ContentLayout text token
  const getTextVariant = (): TextVariantSize => {
    const isLgOrUp = breakpoint === 'lg' || breakpoint === 'xl';
    const isMd = breakpoint === 'md';

    switch (size) {
      case 'hero':
        if (isLgOrUp) return 'xl';
        if (isMd) return 'large';
        return 'medium';
      case 'medium':
        if (isLgOrUp) return 'large';
        if (isMd) return 'medium';
        return 'small';
      case 'small':
        if (isLgOrUp) return 'large';
        if (isMd) return 'medium';
        return 'small';
      default:
        return 'medium';
    }
  };

  const textVariant = getTextVariant();

  return (
    <div className={cardInfoSlotInternalLayoutVariants({ size: textVariant })}>
      {/* Meta (date) */}
      <div className='flex flex-col gap-2'>
        <div className={dateVariants({ size: textVariant })}>
          <div className='flex min-w-0 items-center gap-2'>
            <FileText className='size-4 shrink-0' />
            <span className='truncate'>{formatFullDate(date)}</span>
          </div>
        </div>

        {/* Title */}
        <div
          className={cn(
            titleBlockMinHeightVariants({ size: textVariant }),
            'w-full',
          )}
        >
          <div
            className={cn(
              cardTitleVariants({ size: textVariant }),
              'break-words text-slate-900 dark:text-slate-100',
            )}
          >
            {title}
          </div>
        </div>

        {/* Summary (hidden on small) */}
        {!!summary && size !== 'small' && (
          <div
            className={descriptionBlockMinHeightVariants({ size: textVariant })}
          >
            <p className={descriptionVariants({ size: textVariant })}>
              {summary}
            </p>
          </div>
        )}

        {/* Tags (horizontal scroll mask on overflow) */}
        {tags && tags.length > 0 && (
          <div className='w-full overflow-hidden pt-1'>
            <div
              className={cn(
                'flex flex-nowrap gap-2',
                '[mask-image:linear-gradient(to_right,black_80%,transparent)]',
              )}
            >
              {tags.map((t) => (
                <PillTag
                  key={t}
                  text={t}
                  category='news'
                  variant='primary'
                  size={
                    textVariant === 'xl' || textVariant === 'large'
                      ? 'medium'
                      : 'small'
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className={cn(cardFooterVariants({ size: textVariant }))}>
        <ActionButton
          onClick={onCta}
          size='sm'
          colorScheme='text-red-600 hover:text-red-700 focus-visible:ring-red-500'
          className='hover:underline'
        >
          Read More
        </ActionButton>
      </div>
    </div>
  );
};

/* ============================================================================
 * Component
 * ========================================================================== */

export default function NewsCard({
  size,
  article,
  className,
  onReadMoreClick,
}: NewsCardProps) {
  const { id, heroImage, title } = article;
  const onCta = () => onReadMoreClick?.(id);

  // 'hero' is always a row layout; image on the left with 2/5 width on md+
  if (size === 'hero') {
    return (
      <BaseCardLayout
        layout='row'
        className={cn(
          'transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg',
          className,
        )}
        imageClassName={cn(
          'relative flex-none self-stretch overflow-hidden',
          'rounded-t-xl',
          'md:basis-2/5 md:rounded-l-xl md:rounded-tr-none',
        )}
        textClassName='flex w-full min-w-0 flex-1 flex-col'
        imageSlot={
          <CardImage heroImage={heroImage} title={title} size={size} />
        }
        textSlot={<CardInfo article={article} size={size} onCta={onCta} />}
      />
    );
  }

  // medium: column layout with 16:9 image
  // small : row layout with left image (basis-1/3)
  const isRow = size === 'small';
  const imageColumnClass = cn(
    'relative flex-none overflow-hidden',
    isRow ? 'basis-1/3 self-stretch rounded-l-xl' : '',
  );

  return (
    <BaseCardLayout
      layout={isRow ? 'row' : 'col'}
      className={cn(
        'transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg',
        className,
      )}
      imageClassName={imageColumnClass}
      textClassName='flex w-full min-w-0 flex-1 flex-col'
      imageSlot={
        size === 'medium' ? (
          <div className='relative aspect-[16/9] w-full overflow-hidden rounded-t-xl'>
            <CardImage heroImage={heroImage} title={title} size={size} />
          </div>
        ) : (
          <CardImage heroImage={heroImage} title={title} size={size} />
        )
      }
      textSlot={<CardInfo article={article} size={size} onCta={onCta} />}
    />
  );
}

/* ============================================================================
 * Convenience Wrapper
 * ========================================================================== */

/** Drop-in wrapper when you already have a `NewsArticle` and want defaults. */
export function NewsCardFromArticle({
  article,
  size,
  className,
  onReadMoreClick,
}: NewsCardProps) {
  return (
    <NewsCard
      size={size}
      article={article}
      className={className}
      onReadMoreClick={onReadMoreClick}
    />
  );
}
