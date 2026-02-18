// components/content-hub/card/MediaCard.tsx
'use client';

import React, { useCallback, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Play, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

import { BaseCardLayout } from '@/components/content-hub/card/card-components/ContentCardRootLayout';
import { ContentButton } from '@/components/content-hub/card/card-components/ContentButtons';
import {
  cardInfoSlotInternalLayoutVariants,
  cardTitleVariants,
  titleBlockMinHeightVariants,
  descriptionVariants,
  descriptionBlockMinHeightVariants,
  cardFooterVariants,
} from '@/components/content-hub/card/card-components/ContentLayout';
import { PillTag } from '@/components/ui/custom/PillTags';

/* ============================================================================
 * Types
 * ----------------------------------------------------------------------------
 * Only the fields that are rendered are modeled below. Accepts a flexible
 * `type` to avoid breaking when new media types appear in upstream data.
 * ========================================================================== */

type MediaThumb = string | { url: string; alt?: string };

type KnownMediaType =
  | 'training'
  | 'interview'
  | 'webinar'
  | 'presentation'
  | 'panel'
  | 'keynote'
  | 'talk'
  | 'video'
  | 'podcast'
  | 'audio';

// Allow known values or any future string (no redundant-type-constituents)
type MediaType = KnownMediaType | (string & {});

export interface MediaItem {
  id: string;
  title: string;
  slug?: string;
  description?: string;
  thumbnail?: MediaThumb;
  thumbnailAlt?: string;

  duration?: string;
  type?: MediaType;
  author?: string;
  views?: number;
  publishedAt?: string | number | Date;

  featured?: boolean;
  trending?: boolean;
  trendingRank?: number;

  // tags?: string[]; // intentionally unused/hidden per request
}

export interface MediaCardProps {
  /** Visual size of the card. */
  variant?: 'small' | 'medium' | 'hero';
  /** Media item payload (prefer `media`, fallback to `item` for backward compat). */
  media?: MediaItem;
  /** Back-compat alias for `media`. */
  item?: MediaItem;
  /** Optional outer container classes. */
  className?: string;
  /** Item index for simple staggered animations (ms delay = index * 100). */
  index?: number;
  /** Optional external handler; otherwise navigates to details page. */
  onWatchClick?: (id: string) => void;
}

/* ============================================================================
 * Helpers (pure)
 * ========================================================================== */

/** Format a media type string into Title Case for chips/pills. */
function formatMediaType(t?: MediaType): string {
  if (!t) return '';
  return String(t)
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/* ============================================================================
 * Component
 * ========================================================================== */

export default function MediaCard({
  variant = 'medium',
  media,
  item,
  className,
  index = 0,
  onWatchClick,
}: MediaCardProps) {
  const router = useRouter();

  // Prefer `media`, fallback to legacy `item`.
  const m: MediaItem | undefined = media ?? item;

  // Map card size → shared typography token for ContentLayout.
  type TextSize = 'small' | 'medium' | 'large' | 'xl';
  const textSize: TextSize = useMemo(() => {
    switch (variant) {
      case 'hero':
        return 'xl';
      case 'medium':
        return 'large';
      case 'small':
      default:
        return 'medium';
    }
  }, [variant]);

  /** Open details page for this media item. */
  const openDetails = useCallback(() => {
    if (!m) return;
    const href = `/content-hub/medias/${m.slug ?? m.id}`;
    router.push(href);
  }, [m, router]);

  /** Handle play/watch: prefer external callback; otherwise go to details. */
  const handleWatch = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (!m) return;
      if (onWatchClick) onWatchClick(m.id);
      else openDetails();
    },
    [m, onWatchClick, openDetails],
  );

  if (!m) return null;

  const size: 'small' | 'medium' | 'hero' =
    variant === 'hero' ? 'hero' : variant;

  /* -------------------------------- IMAGE SLOT ------------------------------
   * Safe thumbnail fallback to avoid Next/Image errors. Non-hero variants show
   * a minimal placeholder with a dashed circle + play icon when no thumbnail.
   * ------------------------------------------------------------------------ */
  const thumbUrl =
    typeof m.thumbnail === 'string' ? m.thumbnail : m.thumbnail?.url;
  const hasThumb = Boolean(thumbUrl);
  const thumbAlt =
    m.thumbnailAlt ||
    (typeof m.thumbnail === 'object' ? m.thumbnail?.alt : '') ||
    m.title ||
    'Media thumbnail';

  const imageSlot = hasThumb ? (
    <div className='relative size-full overflow-hidden'>
      <Image
        src={thumbUrl!}
        alt={thumbAlt}
        title={m.title}
        fill
        sizes='(max-width: 1024px) 100vw, 50vw'
        className='object-cover'
        priority={variant === 'hero'}
      />
    </div>
  ) : (
    <div
      className={cn(
        'relative size-full overflow-hidden',
        'bg-gradient-to-br from-muted to-muted-foreground/20',
      )}
      aria-label='Media placeholder'
      role='img'
    >
      {size !== 'hero' && (
        <div className='absolute inset-0 flex items-center justify-center'>
          <div className='rounded-full border border-dashed border-foreground/20 p-3'>
            <Play className='size-6 text-foreground/40' />
          </div>
        </div>
      )}
    </div>
  );

  /* ---------------------------- IMAGE OVERLAY SLOT --------------------------
   * Non-hero: top row shows Trending and Type pills; bottom shows duration.
   * Hero: bottom-left shows full pill stack + title/description + CTA.
   * A centered play button sits above the wash for all sizes.
   * ------------------------------------------------------------------------ */
  const typeText = formatMediaType(m.type);

  const imageOverlaySlot = (
    <div
      className={cn(
        'absolute inset-0 flex size-full flex-col',
        size === 'hero' ? 'items-start justify-end' : 'justify-between',
      )}
    >
      {/* Readability wash */}
      <div className='absolute inset-0 bg-black/50' />

      {/* Top row (non-hero only) */}
      {size !== 'hero' && (
        <div className='relative z-10 flex items-stretch justify-between p-3 sm:p-4 md:p-5'>
          {/* LEFT: Trending */}
          <div className='flex flex-wrap items-center gap-2'>
            {m.trending && (
              <PillTag
                icon={<TrendingUp />}
                text={`#${m.trendingRank ?? ''}`}
                category='media'
                variant='primary'
              />
            )}
          </div>

          {/* RIGHT: Type */}
          <div className='flex items-center gap-2'>
            {typeText && (
              <PillTag text={typeText} category='media' variant='primary' />
            )}
          </div>
        </div>
      )}

      {/* Center play — clickable but visually centered and non-blocking */}
      <div className='pointer-events-none absolute inset-0 z-10 flex items-center justify-center'>
        <button
          type='button'
          onClick={handleWatch}
          aria-label='Play media'
          className={cn(
            'pointer-events-auto inline-flex items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-transform hover:scale-110',
            size === 'hero' ? 'size-16 sm:size-20' : 'size-12',
          )}
        >
          <Play
            fill='currentColor'
            className={cn(
              size === 'hero' ? 'ml-1 size-9 sm:size-10' : 'ml-1 size-6',
            )}
          />
        </button>
      </div>

      {/* Bottom area */}
      <div className='relative z-10 w-full p-3 sm:p-4 md:p-5'>
        {size === 'hero' ? (
          <div className='max-w-3xl text-white'>
            {/* HERO: Pills at bottom-left (Trending → Type → Duration) */}
            <div className='mb-3 flex flex-wrap items-center gap-2'>
              {m.trending && (
                <PillTag
                  icon={<TrendingUp />}
                  text={`Trending #${m.trendingRank ?? ''}`}
                  category='media'
                  variant='primary'
                />
              )}
              {typeText && (
                <PillTag text={typeText} category='media' variant='secondary' />
              )}
              {m.duration && (
                <PillTag
                  text={m.duration}
                  category='media'
                  variant='secondary'
                />
              )}
            </div>

            {/* HERO: Title & optional description (no enforced min-heights) */}
            <h2
              className={cn(
                cardTitleVariants({ size: textSize }),
                'text-white',
              )}
            >
              {m.title}
            </h2>

            {m.description && (
              <p
                className={cn(
                  'mt-2',
                  descriptionVariants({ size: textSize }),
                  'text-white/90',
                )}
              >
                {m.description}
              </p>
            )}

            {/* HERO: CTA */}
            <div
              className={cn(
                'mt-4',
                cardFooterVariants({ size: textSize }),
                'gap-2',
              )}
            >
              <ContentButton
                icon={Play}
                onClick={handleWatch}
                size='sm'
                colorScheme='text-white bg-orange-600 hover:bg-orange-700 focus-visible:ring-orange-500'
                aria-label='Watch now'
              >
                Watch Now
              </ContentButton>
            </div>
          </div>
        ) : (
          // NON-HERO: duration chip at bottom if present
          m.duration && (
            <PillTag text={m.duration} category='media' variant='secondary' />
          )
        )}
      </div>
    </div>
  );

  /* -------------------------------- TEXT SLOT -------------------------------
   * For non-hero variants, render title/description and actions using the
   * shared ContentLayout tokens. (Tags intentionally omitted.)
   * ------------------------------------------------------------------------ */
  const textSlot =
    size === 'hero' ? null : (
      <div className={cardInfoSlotInternalLayoutVariants({ size: textSize })}>
        {/* Title */}
        <div className={titleBlockMinHeightVariants({ size: textSize })}>
          <h3 className={cardTitleVariants({ size: textSize })}>{m.title}</h3>
        </div>

        {/* Description */}
        {m.description && (
          <div
            className={descriptionBlockMinHeightVariants({ size: textSize })}
          >
            <p className={descriptionVariants({ size: textSize })}>
              {m.description}
            </p>
          </div>
        )}

        {/* Footer (actions) */}
        <div className={cn(cardFooterVariants({ size: textSize }), 'gap-2')}>
          <ContentButton
            icon={Play}
            onClick={handleWatch}
            size='sm'
            colorScheme='text-white bg-orange-600 hover:bg-orange-700 focus-visible:ring-orange-500'
            aria-label='Watch'
          >
            Watch
          </ContentButton>
        </div>
      </div>
    );

  /* --------------------------------- LAYOUT --------------------------------
   * `hero` uses a dedicated tall image region and hides the text column.
   * `small`/`medium` render as a column card with a fixed image height.
   * ------------------------------------------------------------------------ */

  const layout: 'row' | 'col' | 'hero' = size === 'hero' ? 'hero' : 'col';

  const imageClassName = cn(
    'relative overflow-hidden',
    size === 'small' && 'h-40 rounded-t-2xl sm:h-44 md:h-48',
    size === 'medium' && 'h-48 rounded-t-2xl sm:h-56 md:h-60 lg:h-64',
    size === 'hero' &&
      'h-[420px] rounded-2xl sm:h-[500px] md:h-[560px] lg:h-[600px] xl:h-[640px]',
  );

  const textClassName = size === 'hero' ? 'hidden' : undefined;

  /* -------------------------------- RENDER --------------------------------- */

  return (
    <div
      className={cn('size-full', className)}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <BaseCardLayout
        layout={layout}
        imagePosition='left'
        imageSlot={imageSlot}
        imageOverlaySlot={imageOverlaySlot}
        textSlot={textSlot}
        overlayPointerEvents='auto'
        className={cn(
          'rounded-2xl bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg',
          size === 'hero' && 'border-none shadow-xl',
        )}
        imageClassName={imageClassName}
        overlayClassName='rounded-2xl'
        textClassName={textClassName}
      />
    </div>
  );
}
