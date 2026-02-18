// components/content-hub/card/EventCard.tsx
'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  ExternalLink,
  MapPin,
} from 'lucide-react';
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

import type { Event as EventType } from '@/lib/schemas/content-hub/Events';

/* ============================================================================
 * EventCard
 * ----------------------------------------------------------------------------
 * Presentational card for Events, supporting three sizes:
 *  - 'hero'   : image-only base with overlay rendering full content
 *  - 'medium' : row layout; overlay renders date stack + format
 *  - 'small'  : row layout; overlay renders date stack + format
 *
 * Image overlays are produced exclusively via `imageOverlaySlot` to keep
 * layout concerns separated and predictable across card sizes.
 * ========================================================================== */

export type EventCardSize = 'small' | 'medium' | 'hero';
type TextVariantSize = 'small' | 'medium' | 'large' | 'xl';

export interface EventCardProps {
  /** Visual size of the card. Controls layout and typography tokens. */
  size: EventCardSize;
  /** Event data model (typed at source). */
  event: EventType;
  /** Optional extra class names for the outer card container. */
  className?: string;
  /** Optional external handler for “View Details” clicks. */
  onViewDetailsClick?: (id: string) => void;
  /** Optional external handler for “Add to Calendar” clicks. */
  onAddToCalendarClick?: (id: string) => void;
}

/* ----------------------------------------------------------------------------
 * Breakpoints
 * - Small, medium, large, x-large flags determined with matchMedia.
 * - Client-only hook used for responsive typography token selection.
 * -------------------------------------------------------------------------- */

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

function useBreakpoint(): Breakpoint {
  const [bp, setBp] = useState<Breakpoint>('sm');

  useEffect(() => {
    const defs = {
      sm: '(min-width: 640px)',
      md: '(min-width: 768px)',
      lg: '(min-width: 1024px)',
      xl: '(min-width: 1280px)',
    } as const;

    const mqs = {
      sm: window.matchMedia(defs.sm),
      md: window.matchMedia(defs.md),
      lg: window.matchMedia(defs.lg),
      xl: window.matchMedia(defs.xl),
    };

    const update = () => {
      if (mqs.xl.matches) setBp('xl');
      else if (mqs.lg.matches) setBp('lg');
      else if (mqs.md.matches) setBp('md');
      else setBp('sm');
    };

    update();
    Object.values(mqs).forEach((mq) => mq.addEventListener('change', update));
    return () =>
      Object.values(mqs).forEach((mq) =>
        mq.removeEventListener('change', update),
      );
  }, []);

  return bp;
}

/* ----------------------------------------------------------------------------
 * Pure formatting helpers (no side effects)
 * -------------------------------------------------------------------------- */

/** Format a full date like “January 5, 2025”. Falls back to raw input on parse failure. */
function formatFullDate(date: string, timeZone?: string): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: timeZone || undefined,
  }).format(d);
}

/** Extract day/month/year parts for the large overlay date tile. */
function getDateTileParts(date: string, timeZone?: string) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return { day: '', month: '', year: '' };

  const fmt = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { ...opts, timeZone }).format(d);

  return {
    day: fmt({ day: '2-digit' }),
    month: fmt({ month: 'long' }),
    year: fmt({ year: 'numeric' }),
  };
}

/** Format a start–end time range with an appended short timezone. */
function formatTimeRange(
  start: string,
  end?: string,
  timeZone?: string,
): string {
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : undefined;
  if (Number.isNaN(startDate.getTime())) return '';

  const timeFmt = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timeZone || undefined,
  });
  const tzFmt = new Intl.DateTimeFormat('en-US', {
    timeZoneName: 'short',
    timeZone: timeZone || undefined,
  });

  const startStr = timeFmt.format(startDate);
  const tz = tzFmt.format(startDate).replace(/^.*\s/, '');
  if (!endDate || Number.isNaN(endDate.getTime())) return `${startStr} ${tz}`;

  const endStr = timeFmt.format(endDate);
  return `${startStr} - ${endStr} ${tz}`;
}

/** Map internal event format → human-readable label. */
function formatLabel(fmt?: EventType['format']): string {
  switch (fmt) {
    case 'in_person':
      return 'In Person';
    case 'online':
      return 'Webinar';
    case 'hybrid':
      return 'Hybrid';
    default:
      return '';
  }
}

/* ----------------------------------------------------------------------------
 * Small presentational subcomponents
 * -------------------------------------------------------------------------- */

const CardImage: React.FC<{
  imageUrl: string;
  alt: string;
  priority?: boolean;
}> = ({ imageUrl, alt, priority }) => (
  <Image
    src={imageUrl}
    alt={alt}
    fill
    sizes='(max-width: 1024px) 100vw, 50vw'
    className='object-cover'
    priority={priority}
  />
);

/** Horizontal metadata row (date, time, optional location). */
const MetaRow: React.FC<{
  dateLabel: string;
  timeLabel: string;
  locationLabel?: string;
  size: TextVariantSize;
}> = ({ dateLabel, timeLabel, locationLabel, size }) => (
  <div
    className={cn(
      dateVariants({ size }),
      'flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold text-slate-700',
      'text-[0.8rem] md:text-base lg:text-base xl:text-base',
    )}
  >
    <div className='flex min-w-0 items-center gap-2'>
      <CalendarDays className='size-4 shrink-0 text-green-600' />
      <span className='truncate'>{dateLabel}</span>
    </div>
    <div className='flex min-w-0 items-center gap-2'>
      <Clock className='size-4 shrink-0 text-green-600' />
      <span className='truncate'>{timeLabel}</span>
    </div>
    {locationLabel && (
      <div className='flex min-w-0 items-center gap-2'>
        <MapPin className='size-4 shrink-0 text-green-600' />
        <span className='truncate'>{locationLabel}</span>
      </div>
    )}
  </div>
);

/* ----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

export default function EventCard({
  size,
  event,
  className,
  onViewDetailsClick,
  onAddToCalendarClick,
}: EventCardProps) {
  const router = useRouter();
  const bp = useBreakpoint();

  // Map screen/breakpoint + size → shared typography token
  const textSize: TextVariantSize = useMemo(() => {
    const lgUp = bp === 'lg' || bp === 'xl';
    const md = bp === 'md';
    switch (size) {
      case 'hero':
        return lgUp ? 'xl' : md ? 'large' : 'medium';
      case 'medium':
        return lgUp ? 'large' : md ? 'medium' : 'small';
      case 'small':
      default:
        return lgUp ? 'medium' : 'small';
    }
  }, [bp, size]);

  const {
    id,
    slug,
    title,
    summary,
    imageUrl,
    schedule,
    location,
    format,
    category,
    cta,
    tags,
  } = event;

  const dateISO = schedule.start;
  const dateLabel = formatFullDate(schedule.start, schedule.timeZone);
  const timeLabel = formatTimeRange(
    schedule.start,
    schedule.end,
    schedule.timeZone,
  );
  const locationLabel = location?.display;

  const { day, month, year } = useMemo(
    () => getDateTileParts(dateISO, schedule.timeZone),
    [dateISO, schedule.timeZone],
  );

  /** Local “view details” handler. Defers to external handler if provided. */
  const viewDetails = useCallback(() => {
    if (onViewDetailsClick) return onViewDetailsClick(id);
    const href = cta?.registerUrl || `/content-hub/events/${slug ?? id}`;
    router.push(href);
  }, [id, slug, cta?.registerUrl, onViewDetailsClick, router]);

  /** Local “add to calendar” handler. Defers to external handler if provided. */
  const addToCalendar = useCallback(() => {
    if (onAddToCalendarClick) return onAddToCalendarClick(id);
    if (cta?.registerUrl)
      window.open(cta.registerUrl, '_blank', 'noopener,noreferrer');
  }, [id, onAddToCalendarClick, cta?.registerUrl]);

  /* -------------------------------- IMAGE SLOT ------------------------------
   * Row parity with News/Report: width/height live on the column. This wrapper
   * is `relative h-full w-full` so the Next/Image `fill` sizing behaves.
   * ------------------------------------------------------------------------ */
  const imageSlot = (
    <div className='relative size-full overflow-hidden'>
      <CardImage imageUrl={imageUrl} alt={title} priority={size !== 'small'} />
    </div>
  );

  /* ---------------------------- IMAGE OVERLAY SLOT --------------------------
   * Single source of truth for overlays:
   *  - hero   : gradient wash + full content (pills, title, meta, summary, CTAs)
   *  - medium : green wash + centered date stack + category pill
   *  - small  : green wash + centered date stack + category pill
   * ------------------------------------------------------------------------ */
  const imageOverlaySlot = useMemo(() => {
    if (size === 'hero') {
      return (
        <div className='absolute inset-0 flex size-full flex-col justify-end rounded-2xl bg-gradient-to-t from-white/90 via-white/70 to-transparent p-4 backdrop-blur-[2px] md:p-6 lg:p-8'>
          {/* Pills */}
          <div className='mb-3 flex flex-wrap gap-2'>
            {tags?.includes('Featured') && (
              <PillTag text='Featured' category='event' variant='primary' />
            )}
            {category?.name && (
              <PillTag
                text={category.name}
                category='event'
                variant='secondary'
              />
            )}
            {formatLabel(format) && (
              <PillTag
                text={formatLabel(format)}
                category='event'
                variant='secondary'
              />
            )}
          </div>

          {/* Title */}
          <div className={cn(titleBlockMinHeightVariants({ size: textSize }))}>
            <h3
              className={cn(
                cardTitleVariants({ size: textSize }),
                'text-foreground',
              )}
            >
              {title}
            </h3>
          </div>

          {/* Meta */}
          <div className='mt-2'>
            <MetaRow
              dateLabel={dateLabel}
              timeLabel={timeLabel}
              locationLabel={locationLabel}
              size={textSize}
            />
          </div>

          {/* Description */}
          {summary && (
            <div
              className={cn(
                'mt-2',
                descriptionBlockMinHeightVariants({ size: textSize }),
              )}
            >
              <p className={descriptionVariants({ size: textSize })}>
                {summary}
              </p>
            </div>
          )}

          {/* CTAs */}
          <div
            className={cn(
              cardFooterVariants({ size: textSize }),
              'mt-3 flex items-center gap-2',
            )}
          >
            <ContentButton
              icon={ExternalLink}
              onClick={viewDetails}
              size='sm'
              colorScheme='text-white bg-green-600 hover:bg-green-700 focus-visible:ring-green-500'
            >
              View Details
            </ContentButton>
            <ContentButton
              icon={CalendarPlus}
              onClick={addToCalendar}
              size='sm'
              variant='outline'
              colorScheme='bg-white text-foreground border border-muted hover:bg-muted/30 focus-visible:ring-green-500/40'
            >
              Add to Calendar
            </ContentButton>
          </div>
        </div>
      );
    }

    // medium & small overlays
    const showDateStack = Boolean(day && month && year);
    return (
      <div className='absolute inset-0'>
        {/* Centered date stack + category pill (z-10) */}
        {showDateStack && (
          <div className='absolute inset-0 z-10 flex flex-col items-center justify-center drop-shadow'>
            <span className='text-5xl font-extrabold leading-none text-blue-800 md:text-6xl'>
              {day}
            </span>
            <span className='mt-1 text-xl font-semibold text-slate-800 md:text-2xl'>
              {month}
            </span>
            <span className='text-base font-semibold text-slate-800 opacity-90 md:text-lg'>
              {year}
            </span>
            {category?.name && (
              <div className='mt-3'>
                <PillTag
                  text={category.name}
                  category='event'
                  variant='primary'
                />
              </div>
            )}
          </div>
        )}

        {/* Readability wash (green → white) */}
        <div className='absolute inset-0 z-0 bg-emerald-600/35' />
        <div className='absolute inset-0 z-0 bg-white/35' />
      </div>
    );
  }, [
    size,
    day,
    month,
    year,
    format,
    title,
    textSize,
    dateLabel,
    timeLabel,
    locationLabel,
    summary,
    tags,
    category,
    viewDetails,
    addToCalendar,
  ]);

  /* -------------------------------- TEXT SLOT -------------------------------
   * For non-hero sizes, render header pills, title, meta, optional summary,
   * and consistent CTAs using shared ContentLayout tokens.
   * ------------------------------------------------------------------------ */
  const textSlot = useMemo(() => {
    if (size === 'hero') return null;

    return (
      <div className={cardInfoSlotInternalLayoutVariants({ size: textSize })}>
        {/* Header pills: Featured & Format (format is kept off for 'small') */}
        <div className='flex flex-wrap gap-2'>
          {size !== 'small' && tags?.includes('Featured') && (
            <PillTag text='Featured' category='event' variant='primary' />
          )}
          {size !== 'small' && format && (
            <PillTag
              text={formatLabel(format)}
              category='event'
              variant='secondary'
            />
          )}
          {size === 'small' &&
            false /* deliberate: keep format off header for small */ &&
            formatLabel(format) && (
              <PillTag
                text={formatLabel(format)}
                category='event'
                variant='secondary'
              />
            )}
        </div>

        {/* Title */}
        <div
          className={cn(
            titleBlockMinHeightVariants({ size: textSize }),
            'w-full',
          )}
        >
          <h3 className={cardTitleVariants({ size: textSize })}>{title}</h3>
        </div>

        {/* Meta */}
        <MetaRow
          dateLabel={dateLabel}
          timeLabel={timeLabel}
          locationLabel={locationLabel}
          size={textSize}
        />

        {/* Summary */}
        {size !== 'small' && summary && (
          <div
            className={descriptionBlockMinHeightVariants({ size: textSize })}
          >
            <p
              className={cn(
                descriptionVariants({ size: textSize }),
                'font-semibold text-slate-400',
              )}
            >
              {summary}
            </p>
          </div>
        )}

        {/* CTAs */}
        <div
          className={cn(
            cardFooterVariants({ size: textSize }),
            'flex items-center gap-2',
          )}
        >
          <ContentButton
            icon={ExternalLink}
            onClick={viewDetails}
            size='sm'
            colorScheme='text-white bg-green-600 hover:bg-green-700 focus-visible:ring-green-500'
          >
            View Details
          </ContentButton>
          <ContentButton
            icon={CalendarPlus}
            onClick={addToCalendar}
            size='sm'
            variant='outline'
            colorScheme='border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground'
          >
            Add to Calendar
          </ContentButton>
        </div>
      </div>
    );
  }, [
    size,
    textSize,
    title,
    dateLabel,
    timeLabel,
    locationLabel,
    summary,
    tags,
    format,
    viewDetails,
    addToCalendar,
  ]);

  /* -------------------------------- LAYOUT --------------------------------- */

  const layout: 'row' | 'col' | 'hero' = size === 'hero' ? 'hero' : 'row';
  const imagePosition: 'left' | 'right' = 'left';

  // Image column sizing by card size
  const imageColumnClass = cn(
    'relative flex-none overflow-hidden',
    size === 'medium' &&
      'basis-1/3 self-stretch rounded-l-2xl sm:basis-5/12 md:basis-2/5 md:border-r md:border-border lg:basis-[38%]',
    size === 'small' &&
      'basis-2/5 self-stretch rounded-l-2xl sm:basis-1/3 md:basis-5/12',
    size === 'hero' &&
      'h-80 w-full rounded-2xl sm:h-80 md:h-[25rem] lg:h-[30rem] xl:h-[35rem]',
  );

  const textColumnClass = cn(
    'flex w-full min-w-0 flex-1 flex-col',
    size !== 'small' ? 'p-3 md:p-4 md:pl-6' : 'p-3',
  );

  /* --------------------------------- RENDER -------------------------------- */

  return (
    <BaseCardLayout
      layout={layout}
      imagePosition={imagePosition}
      imageSlot={imageSlot}
      imageOverlaySlot={imageOverlaySlot}
      textSlot={textSlot}
      overlayPointerEvents='auto'
      className={cn(
        'rounded-2xl bg-background shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg',
        className,
      )}
      imageClassName={imageColumnClass}
      overlayClassName='rounded-2xl'
      textClassName={textColumnClass}
    />
  );
}
