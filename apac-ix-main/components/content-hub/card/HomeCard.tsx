// components/content-hub/card/HomeCard.tsx
'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { Clock, MapPin, FileText, Play, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import Link from 'next/link';

import {
  HomeCardProps,
  HomeCardVariant,
  assertValidHomeCardProps, // dev-only runtime checker
} from '@/lib/schemas/content-hub/Home';

// Base layout (do not change import path)
import { BaseCardLayout } from '@/components/content-hub/card/card-components/ContentCardRootLayout';

// Typography / spacing variants (do not change import path)
import {
  cardInfoSlotInternalLayoutVariants,
  cardFooterVariants,
  cardTitleVariants,
  dateVariants,
  titleBlockMinHeightVariants,
} from '@/components/content-hub/card/card-components/ContentLayout';

import { PillTag } from '@/components/ui/custom/PillTags';

/* ============================================================================
 * HomeCard
 * ----------------------------------------------------------------------------
 * Presentational, size/variant-aware card used across the Content Hub for
 * News, Reports, Events, and Media.
 *
 * Behavior:
 * - size = 'medium' : only the CTA link is clickable.
 * - size = 'small' | 'compact' : the entire card is clickable.
 *
 * Responsibilities:
 * - Map props → layout structure and variant theme tokens.
 * - Render size/variant-aware overlays (labels, date/duration).
 * - Delegate structure to BaseCardLayout.
 * - Keep helpers pure and side-effect free.
 * ========================================================================== */

/* ----------------------------------------------------------------------------
 * Variant theme tokens (borders, accent text, button color schemes)
 * Keep styling decisions isolated and extendable per variant.
 * -------------------------------------------------------------------------- */
const theme: Record<
  HomeCardVariant,
  {
    accentBorder: string;
    textAccent: string;
    btnPrimary: string;
    btnGhost: string;
  }
> = {
  news: {
    accentBorder: 'border-red-500',
    textAccent: 'text-red-600 hover:text-red-700 focus-visible:ring-red-500',
    btnPrimary:
      'bg-red-600 hover:bg-red-700 text-white focus-visible:ring-red-500',
    btnGhost:
      'text-red-600 hover:bg-red-50 focus-visible:ring-red-500 dark:hover:bg-red-900/20',
  },
  report: {
    accentBorder: 'border-blue-500',
    textAccent: 'text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500',
    btnPrimary:
      'bg-blue-600 hover:bg-blue-700 text-white focus-visible:ring-blue-500',
    btnGhost:
      'text-blue-600 hover:bg-blue-50 focus-visible:ring-blue-500 dark:hover:bg-blue-900/20',
  },
  event: {
    accentBorder: 'border-green-500',
    textAccent:
      'text-green-600 hover:text-green-700 focus-visible:ring-green-500',
    btnPrimary:
      'bg-green-600 hover:bg-green-700 text-white focus-visible:ring-green-500',
    btnGhost:
      'text-green-600 hover:bg-green-50 focus-visible:ring-green-500 dark:hover:bg-green-900/20',
  },
  media: {
    accentBorder: 'border-orange-500',
    textAccent:
      'text-orange-600 hover:text-orange-700 focus-visible:ring-orange-500',
    btnPrimary:
      'bg-orange-600 hover:bg-orange-700 text-white focus-visible:ring-orange-500',
    btnGhost:
      'text-orange-600 hover:bg-orange-50 focus-visible:ring-orange-500 dark:hover:bg-orange-900/20',
  },
};

/* ----------------------------------------------------------------------------
 * Helpers (pure)
 * -------------------------------------------------------------------------- */

/** Preferred metadata display format per variant. */
const metaFormatByVariant: Record<
  HomeCardVariant,
  'fulldate' | 'monthyear' | 'datetime'
> = {
  news: 'fulldate',
  report: 'monthyear',
  event: 'datetime',
  media: 'datetime',
};

/** CTA text per variant. */
const actionTextByVariant: Record<HomeCardVariant, string> = {
  news: 'Read More',
  report: 'View Report',
  event: 'Learn More',
  media: 'Watch Now',
};

/** Capitalize a variant string for labels. */
const toVariantLabel = (v?: string | null) =>
  typeof v === 'string' && v.length ? v[0].toUpperCase() + v.slice(1) : '';

/** Format an ISO date string. */
const formatDate = (dateString: string, format: 'fulldate' | 'monthyear') => {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;

  return format === 'monthyear'
    ? d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
};

/** Parse a date into parts for event/media overlays. */
const parseDateForOverlay = (dateString?: string) => {
  if (!dateString)
    return {
      day: null as number | null,
      month: null as string | null,
      year: null as number | null,
    };

  const d = new Date(dateString);
  if (Number.isNaN(d.getTime()))
    return {
      day: null as number | null,
      month: null as string | null,
      year: null as number | null,
    };

  return {
    day: d.getDate(),
    month: d.toLocaleDateString('en-US', { month: 'long' }),
    year: d.getFullYear(),
  };
};

/* ============================================================================
 * Component
 * ========================================================================== */
export default function HomeCard({
  size,
  variant,
  content,
  className,
  onActionClick,
}: HomeCardProps) {
  // Dev-time runtime validation (no logic/UI changes)
  if (process.env.NODE_ENV !== 'production') {
    assertValidHomeCardProps({
      size,
      variant,
      content,
      className,
      onActionClick,
    });
  }

  // Defensive defaults
  const safeVariant: HomeCardVariant = variant ?? 'news';
  const palette = theme[safeVariant];
  const metaFormat = metaFormatByVariant[safeVariant];
  const actionText = actionTextByVariant[safeVariant];

  const {
    id,
    href,
    imageUrl,
    imageAlt,
    title,
    publishDate,
    imageTag,
    duration,
    time,
    location,
  } = content;

  const layout = size === 'compact' ? 'row' : 'col';
  const borderBySize =
    size === 'compact'
      ? 'border-y-0 border-r-0 border-l-4'
      : 'border-x-0 border-b-0 border-t-4';

  /** Full-card click handler (only for small & compact). Medium uses CTA only. */
  const handleCardClick: React.MouseEventHandler<HTMLDivElement> = () => {
    if (size === 'medium') return; // medium is CTA-only
    onActionClick?.(id, href);
  };

  /* -------------------------------- IMAGE SLOT ------------------------------ */
  const imageSlot = (
    <div
      className={cn(
        'relative overflow-hidden',
        layout === 'col' && 'w-full',
        layout === 'col' &&
          size === 'medium' &&
          'aspect-[16/9] md:aspect-[4/3]',
        layout === 'col' && size === 'small' && 'aspect-[16/9]',
        layout === 'row' &&
          'aspect-[4/3] h-full w-[100px] sm:w-[110px] md:w-[120px] lg:w-[130px]',
      )}
    >
      <Image
        src={imageUrl}
        alt={imageAlt ?? title}
        fill
        sizes='(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw'
        className={cn(
          'object-cover',
          safeVariant === 'event' && size === 'medium' && 'saturate-50',
        )}
        priority={size === 'medium'}
      />
    </div>
  );

  /* ---------------------------- IMAGE OVERLAY SLOT -------------------------- */
  const imageOverlaySlot = useMemo(() => {
    const { day, month, year } = parseDateForOverlay(publishDate);

    if (size === 'compact') return null; // compact has no image overlay

    if (size === 'small') {
      // Small overlays (label + gradient + title + optional duration for media)
      return (
        <>
          <div className='absolute left-3 top-3 z-10'>
            {toVariantLabel(safeVariant) && (
              <PillTag
                text={toVariantLabel(safeVariant)}
                category={safeVariant}
                variant='primary'
                size='small'
              />
            )}
          </div>

          {/* Gradient fade for legibility */}
          <div className='pointer-events-none absolute inset-x-0 bottom-0 z-0 h-1/2 bg-gradient-to-t from-black/60 via-black/25 to-transparent' />

          <div className='absolute inset-x-3 bottom-3 z-10 sm:inset-x-4 sm:bottom-4'>
            <div className='line-clamp-2 text-base font-semibold leading-tight text-white drop-shadow sm:text-lg'>
              {title}
            </div>
          </div>

          {safeVariant === 'media' && duration && (
            <div className='absolute bottom-3 right-3 z-10'>
              <PillTag
                text={duration}
                category={safeVariant}
                variant='secondary'
              />
            </div>
          )}
        </>
      );
    }

    // Medium overlays
    return (
      <>
        {/* Variant label top-right */}
        <div className='absolute right-3 top-3 z-10'>
          {toVariantLabel(safeVariant) && (
            <PillTag
              text={toVariantLabel(safeVariant)}
              category={safeVariant}
              variant='primary'
              size='small'
            />
          )}
        </div>

        {/* Media overlay with play icon */}
        {safeVariant === 'media' && (
          <>
            <div className='absolute inset-0 flex items-center justify-center bg-black/15'>
              <Play
                className='size-12 text-white/95 drop-shadow-lg'
                fill='currentColor'
              />
            </div>
            {duration && (
              <div className='absolute bottom-3 left-3 z-10'>
                <PillTag
                  text={duration}
                  category={safeVariant}
                  variant='secondary'
                />
              </div>
            )}
          </>
        )}

        {/* Event overlay with big date */}
        {safeVariant === 'event' && day && month && year && (
          <>
            <div className='absolute inset-0 flex flex-col items-center justify-center bg-black/35 text-white backdrop-blur-[1px]'>
              <div className='text-4xl font-bold tracking-tight md:text-5xl'>
                {day}
              </div>
              <div className='text-lg font-medium uppercase md:text-xl'>
                {month}
              </div>
              <div className='text-base font-medium'>{year}</div>
            </div>
            {imageTag && (
              <div className='absolute bottom-3 left-1/2 z-10 -translate-x-1/2'>
                <PillTag
                  text={imageTag}
                  category={safeVariant}
                  variant='secondary'
                />
              </div>
            )}
          </>
        )}
      </>
    );
  }, [size, safeVariant, publishDate, title, duration, imageTag]);

  /* -------------------------------- META ROW -------------------------------- */
  const MetaRow: React.FC = () => {
    // Non-datetime formats (news/reports)
    if (metaFormat !== 'datetime') {
      const display =
        metaFormat === 'monthyear'
          ? formatDate(publishDate, 'monthyear')
          : formatDate(publishDate, 'fulldate');

      return (
        <div
          className={cn(
            dateVariants({ size: size === 'compact' ? 'small' : size }),
          )}
        >
          <div className='flex min-w-0 items-center gap-2'>
            <FileText className='size-4 shrink-0' />
            <span className='truncate'>{display}</span>
          </div>
        </div>
      );
    }

    // Datetime (events/media)
    return (
      <div
        className={cn(
          dateVariants({ size: size === 'compact' ? 'small' : size }),
        )}
      >
        <div className='flex min-w-0 items-center gap-4'>
          {safeVariant === 'media' && duration ? (
            <div className='flex items-center gap-2'>
              <Clock className='size-4' />
              <span className='truncate'>{duration}</span>
            </div>
          ) : (
            <>
              {time && (
                <div className='flex items-center gap-2'>
                  <Clock className='size-4' />
                  <span className='truncate'>{time}</span>
                </div>
              )}
              {location && (
                <div className='flex items-center gap-2'>
                  <MapPin className='size-4' />
                  <span className='truncate'>{location}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  /* -------------------------------- INFO SLOT ------------------------------- */
  const InfoSlot: React.FC = () => {
    if (size === 'small') {
      return (
        <div className={cn(cardInfoSlotInternalLayoutVariants(), 'gap-1 p-1')}>
          <div className={cn(cardFooterVariants({ size: 'small' }))}>
            <MetaRow />
          </div>
        </div>
      );
    }

    if (size === 'compact') {
      return (
        <div
          className={cn(
            cardInfoSlotInternalLayoutVariants(),
            'min-w-0 flex-1 gap-2 p-1',
          )}
        >
          {toVariantLabel(safeVariant) && (
            <div className='self-start'>
              <PillTag
                text={toVariantLabel(safeVariant)}
                category={safeVariant}
                variant='primary'
                size='small'
              />
            </div>
          )}

          <div
            className={cn(
              titleBlockMinHeightVariants({ size: 'small' }),
              'w-full min-w-0',
            )}
          >
            <div
              className={cn(
                cardTitleVariants({ size: 'small' }),
                'line-clamp-2 overflow-hidden break-words',
                'text-slate-900 dark:text-slate-100',
                'group-hover:text-slate-900 dark:group-hover:text-slate-100',
              )}
            >
              {title}
            </div>
          </div>

          <div className={cn(cardFooterVariants({ size: 'small' }))}>
            <MetaRow />
          </div>
        </div>
      );
    }

    // size = 'medium'
    return (
      <div className={cn(cardInfoSlotInternalLayoutVariants(), 'gap-1 p-1')}>
        <div className='w-full'>
          <MetaRow />
        </div>

        <div
          className={cn(
            titleBlockMinHeightVariants({ size: 'medium' }),
            'w-full',
          )}
        >
          <div
            className={cn(
              cardTitleVariants({ size: 'medium' }),
              'line-clamp-2 break-words',
              'text-slate-900 dark:text-slate-100',
              'group-hover:text-slate-900 dark:group-hover:text-slate-100',
            )}
          >
            {title}
          </div>
        </div>

        {/* CTA row (medium only) */}
        <div className='w-full'>
          <Link
            href={href}
            onClick={() => onActionClick?.(id, href)}
            className={cn(
              'inline-flex items-center whitespace-nowrap rounded-md p-0 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
              palette.textAccent,
            )}
          >
            {actionText} <ChevronRight className='ml-1 size-4' />
          </Link>
        </div>
      </div>
    );
  };

  /* --------------------------------- RENDER -------------------------------- */
  const card = (
    <BaseCardLayout
      layout={layout}
      imagePosition='left'
      className={cn(
        'group overflow-hidden rounded-xl bg-white shadow-sm dark:bg-neutral-900',
        'transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg',
        borderBySize,
        palette.accentBorder,
        className,
        layout === 'row' && 'items-stretch',
      )}
      imageClassName={cn(
        'relative flex-none self-stretch',
        layout === 'col' && 'w-full',
      )}
      textClassName={cn(
        'flex flex-col',
        layout === 'col' ? 'w-full' : 'min-w-0 flex-1',
      )}
      imageSlot={imageSlot}
      imageOverlaySlot={imageOverlaySlot}
      overlayClassName='p-3 sm:p-4'
      textSlot={<InfoSlot />}
      textPadding='p-1 md:p-2'
    />
  );

  return size === 'medium' ? (
    card
  ) : (
    <div
      role='button'
      tabIndex={0}
      onClick={handleCardClick}
      className='cursor-pointer'
    >
      {card}
    </div>
  );
}
