/**
 * DynamicBreadcrumb — auto + controlled
 *
 * - Auto mode (default): builds breadcrumbs from the current URL.
 *   - You can override only the current page label via `currentLabel`.
 *   - Optionally tweak intermediate labels via `customLabels`.
 *
 * - Controlled mode: pass `items` to fully define the breadcrumb.
 *   - Useful for dynamic titles or completely custom trails.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import { routeLabels } from './config/navigation';

type CrumbItem = {
  label: string;
  href: string;
  /** If true, render as current (non-link) */
  active?: boolean;
};

export interface DynamicBreadcrumbProps {
  // Common visuals
  rootLabel?: string;
  homeIcon?: React.ReactNode;
  separatorIcon?: React.ReactNode;
  className?: string;

  /**
   * CONTROLLED MODE:
   * Provide a full breadcrumb trail. If present, auto mode is skipped.
   */
  items?: CrumbItem[];

  /**
   * AUTO MODE ONLY:
   * Override the label of the *current* page (last crumb).
   * Example: currentLabel = article.title
   */
  currentLabel?: string;

  /**
   * AUTO MODE ONLY:
   * Optional labels for specific absolute paths (for intermediate crumbs).
   * Example: { '/content-hub': 'Content Hub', '/content-hub/news': 'News' }
   */
  customLabels?: Record<string, string>;

  /**
   * AUTO MODE ONLY:
   * Auto-format raw segments: "ai-research" -> "Ai research".
   * (Keeps it simple; use customLabels for perfect casing like "AI Research")
   */
  autoFormatFallback?: boolean;
}

function formatSegment(seg: string) {
  const s = seg.replace(/-/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function DynamicBreadcrumb({
  // visuals
  rootLabel = 'Home',
  homeIcon = <Home className='size-4' />,
  separatorIcon = <ChevronRight className='size-4' />,
  className,

  // controlled
  items,

  // auto
  currentLabel,
  customLabels,
  autoFormatFallback = true,
}: DynamicBreadcrumbProps) {
  const pathname = usePathname();

  // ----- CONTROLLED MODE -----
  if (items && items.length > 0) {
    return (
      <nav
        aria-label='Breadcrumb'
        className={cn(
          'mb-4 flex items-center text-sm text-muted-foreground',
          className,
        )}
      >
        <ol className='flex items-center space-x-2'>
          {items.map((it, index) => {
            const isLast = it.active ?? index === items.length - 1;
            return (
              <li key={`${it.href}-${index}`} className='flex items-center'>
                {index > 0 && (
                  <span
                    className='mx-2 text-muted-foreground'
                    aria-hidden='true'
                  >
                    {separatorIcon}
                  </span>
                )}

                {isLast ? (
                  <span
                    className='font-medium text-foreground'
                    aria-current='page'
                  >
                    {it.href === '/' ? homeIcon : null}
                    {it.href === '/' ? (
                      <span className='sr-only'>{it.label}</span>
                    ) : (
                      <span>{it.label}</span>
                    )}
                  </span>
                ) : (
                  <Link
                    href={it.href}
                    className='flex items-center hover:text-foreground'
                  >
                    {it.href === '/' ? homeIcon : null}
                    {it.href === '/' ? (
                      <span className='sr-only'>{it.label}</span>
                    ) : (
                      <span>{it.label}</span>
                    )}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  // ----- AUTO MODE -----
  if (pathname === '/') return null;

  const segments = pathname.split('/').filter(Boolean);

  const autoCrumbs: CrumbItem[] = segments.map((segment, index) => {
    const path = `/${segments.slice(0, index + 1).join('/')}`;

    // Priority for label:
    // 1) customLabels[path]
    // 2) auto-format of raw segment (optional)
    // (If you keep routeLabels, add it in between as another fallback)
    const label =
      customLabels?.[path] ??
      routeLabels[path] ??
      (autoFormatFallback ? formatSegment(segment) : segment);

    return { href: path, label };
  });

  // Prepend Home
  autoCrumbs.unshift({ href: '/', label: rootLabel });

  // Override current page label if provided
  if (currentLabel && autoCrumbs.length > 0) {
    autoCrumbs[autoCrumbs.length - 1].label = currentLabel;
  }

  return (
    <nav
      aria-label='Breadcrumb'
      className={cn(
        'mb-4 flex items-center text-sm text-muted-foreground',
        className,
      )}
    >
      <ol className='flex items-center space-x-2'>
        {autoCrumbs.map((it, index) => {
          const isLast = index === autoCrumbs.length - 1;
          return (
            <li key={`${it.href}-${index}`} className='flex items-center'>
              {index > 0 && (
                <span className='mx-2 text-muted-foreground' aria-hidden='true'>
                  {separatorIcon}
                </span>
              )}

              {isLast ? (
                <span
                  className='font-medium text-foreground'
                  aria-current='page'
                >
                  {it.href === '/' ? homeIcon : null}
                  {it.href === '/' ? (
                    <span className='sr-only'>{it.label}</span>
                  ) : (
                    <span>{it.label}</span>
                  )}
                </span>
              ) : (
                <Link
                  href={it.href}
                  className='flex items-center hover:text-foreground'
                >
                  {it.href === '/' ? homeIcon : null}
                  {it.href === '/' ? (
                    <span className='sr-only'>{it.label}</span>
                  ) : (
                    <span>{it.label}</span>
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
