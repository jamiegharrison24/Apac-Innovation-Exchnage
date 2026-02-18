// components/ui/SectionHeader.tsx
import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/ui';
import { ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';

/**
 * Props for the SectionHeader component.
 */
export interface SectionHeaderProps {
  /**
   * Which action button to display: a "View All" link or filter controls.
   */
  actionButton?: 'viewAll' | 'filters';
  /**
   * Section type, which determines the color theme for icons and controls. Defaults to 'news'.
   */
  type?: 'home' | 'news' | 'report' | 'event' | 'media';
  /**
   * Title content to render inside the header. Can be text or custom nodes.
   */
  children: React.ReactNode;
  /**
   * Optional icon component to display next to the title.
   */
  icon?: React.ElementType;
  /**
   * Href for the "View All" link.
   */
  viewAllHref?: string;
  /**
   * Additional className for the root container.
   */
  className?: string;
}

/**
 * SectionHeader renders a title (children), optional icon, and either a "View All" link or filter/sort controls.
 * The title text is always black; the `type` prop only affects icons and control colors.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  actionButton,
  type = 'home', // Default type remains 'home'
  children,
  icon: Icon,
  viewAllHref = '#',
  className,
}) => {
  // Updated color theme map per section type (for icons/buttons/links/borders)
  const colorConfig = {
    home: 'text-purple-700 hover:text-purple-800 stroke-purple-700 border-purple-500 focus-visible:ring-purple-500',
    news: 'text-red-600 hover:text-red-700 stroke-red-600 border-red-500 focus-visible:ring-red-500',
    report:
      'text-blue-600 hover:text-blue-700 stroke-blue-600 border-blue-500 focus-visible:ring-blue-500',
    event:
      'text-green-600 hover:text-green-700 stroke-green-600 border-green-500 focus-visible:ring-green-500',
    media:
      'text-orange-600 hover:text-orange-700 stroke-orange-600 border-orange-500 focus-visible:ring-orange-500',
  } as const;

  const themeClass = colorConfig[type];

  return (
    <div
      className={cn(
        'mb-5 flex items-center justify-between md:mb-6',
        className,
      )}
    >
      {/* Title and optional icon */}
      <h2
        className={cn(
          'flex items-center gap-2 text-xl font-semibold tracking-tight text-black md:text-2xl',
        )}
      >
        {/* Icon is themed with text and stroke color from themeClass */}
        {Icon && (
          <Icon className={cn('size-5 shrink-0 md:size-6', themeClass)} />
        )}
        {/* Title text remains black as per component description */}
        <span className='text-black'>{children}</span>
      </h2>

      {/* "View All" link */}
      {actionButton === 'viewAll' && (
        <Link
          href={viewAllHref}
          className={cn(
            'whitespace-nowrap text-xs font-medium hover:underline sm:text-sm',
            themeClass, // Applies themed text and hover text color
          )}
        >
          View All
        </Link>
      )}

      {/* Filters and sort controls */}
      {actionButton === 'filters' && (
        <div className='flex flex-col items-center justify-end gap-3 sm:flex-row'>
          <Button
            variant='outline'
            size='sm'
            className={cn(
              'w-full bg-background hover:bg-muted/50 sm:w-auto',
              themeClass, // Applies themed text and border color. Focus ring also themed.
            )}
          >
            <SlidersHorizontal
              className={cn('mr-2 size-3.5 shrink-0', themeClass)}
            />{' '}
            {/* Icon themed */}
            Filter
          </Button>

          <Select defaultValue='latest'>
            <SelectTrigger
              className={cn(
                'h-9 w-full bg-background px-3 text-xs hover:bg-muted/50 sm:w-auto',
                themeClass, // Applies themed text and border color. Focus ring also themed.
              )}
            >
              <ArrowUpDown
                className={cn('mr-2 size-3.5 shrink-0', themeClass)}
              />{' '}
              {/* Icon themed */}
              <SelectValue placeholder='Sort by' />
            </SelectTrigger>
            <SelectContent>
              {/* SelectItems are not directly themed by themeClass here, they use default SelectItem styling */}
              <SelectItem value='latest'>Latest</SelectItem>
              <SelectItem value='popular'>Popular</SelectItem>
              <SelectItem value='relevant'>Relevant</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
};
