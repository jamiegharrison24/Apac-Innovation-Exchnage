// components/content-hub/card/card-components/ContentCardRootLayout.tsx
import React from 'react';
import { cn } from '@/lib/utils/ui';

export interface BaseCardLayoutProps {
  layout?: 'row' | 'col' | 'hero';
  imagePosition?: 'left' | 'right';
  imageSlot: React.ReactNode;
  imageOverlaySlot?: React.ReactNode;
  textSlot?: React.ReactNode;
  overlayPointerEvents?: 'none' | 'auto';
  imagePadding?: string;
  textPadding?: string;
  className?: string;
  imageClassName?: string;
  overlayClassName?: string;
  textClassName?: string;
  as?: 'article' | 'div' | 'section';
  role?: React.AriaRole;
  tabIndex?: number;
}

export function BaseCardLayout({
  layout = 'row',
  imageSlot,
  imageOverlaySlot,
  textSlot,
  className,
  imageClassName,
  textClassName,
  overlayClassName,
  textPadding = 'p-1 md:p-2',
  overlayPointerEvents = 'none',
}: BaseCardLayoutProps) {
  const isRow = layout === 'row';
  const isHero = layout === 'hero';

  return (
    <div
      className={cn(
        // keep defaults light; callers can override
        'overflow-hidden rounded-2xl bg-background shadow-sm',
        className,
      )}
    >
      <div className={cn(isRow ? 'flex items-stretch' : 'flex flex-col')}>
        {/* image */}
        <div
          className={cn(
            'relative',
            imageClassName,
            // ensure hero image and overlay clip together
            isHero && 'overflow-hidden rounded-2xl',
          )}
        >
          {imageSlot}

          {/* shared overlay path */}
          {imageOverlaySlot ? (
            <div
              className={cn(
                'absolute inset-0 rounded-2xl',
                overlayPointerEvents === 'auto'
                  ? 'pointer-events-auto'
                  : 'pointer-events-none',
                overlayClassName,
              )}
            >
              {imageOverlaySlot}
            </div>
          ) : null}
        </div>

        {/* text — render only when not hero and content exists */}
        {!isHero && textSlot ? (
          <div
            className={cn(
              !isRow && 'flex w-full flex-col items-stretch',
              isRow && 'flex min-w-0 flex-1 flex-col justify-between',
              textPadding,
              textClassName,
            )}
          >
            {textSlot}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default BaseCardLayout;
