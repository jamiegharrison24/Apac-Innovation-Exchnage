import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/ui';
import {
  FileText,
  CalendarClock,
  Film,
  Laptop2,
  LayoutDashboard,
  BarChart,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';

// Define the types for props
export type CategoryItem = {
  id: string | number;
  title: string;
  date: string;
  href: string;
};

export type CategoryType =
  | 'technology'
  | 'policy'
  | 'analysis'
  | 'events'
  | 'media';

export interface CategorySummaryCardProps {
  categoryType: CategoryType;
  categoryTitle: string;
  itemCount: number;
  itemUnit?: string;
  items: CategoryItem[];
  viewAllLink: string;
  icon?: React.ElementType;
  itemIcon?: React.ElementType;
  className?: string;
}

// Helper to map categoryType to colors and default icons
const categoryStyles: Record<
  CategoryType,
  { bg: string; iconColor: string; defaultIcon: React.ElementType }
> = {
  technology: {
    bg: 'bg-blue-100 dark:bg-blue-600/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    defaultIcon: Laptop2,
  },
  policy: {
    bg: 'bg-blue-100 dark:bg-blue-600/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    defaultIcon: LayoutDashboard,
  },
  analysis: {
    bg: 'bg-blue-100 dark:bg-blue-600/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    defaultIcon: BarChart,
  },
  events: {
    bg: 'bg-blue-100 dark:bg-blue-600/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    defaultIcon: CalendarClock,
  },
  media: {
    bg: 'bg-blue-100 dark:bg-blue-600/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    defaultIcon: Film,
  },
};

export const CategorySummaryCard: React.FC<CategorySummaryCardProps> = ({
  categoryType,
  categoryTitle,
  itemCount,
  itemUnit = 'items',
  items,
  viewAllLink,
  icon,
  itemIcon: ItemIcon = FileText,
  className,
}) => {
  const styles = categoryStyles[categoryType];
  const MainIcon = icon || styles.defaultIcon;

  // Internal component for each listed item
  const ListItem: React.FC<CategoryItem> = ({ title, date, href }) => (
    <Link
      href={href}
      className='group -mx-3 flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50 dark:hover:bg-neutral-800/60'
    >
      <div className={cn('mt-1 shrink-0 rounded-md p-2', styles.bg)}>
        <ItemIcon className={cn('size-4', styles.iconColor)} />
      </div>
      <div className='grow'>
        <p className='line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:text-primary'>
          {title}
        </p>
        <p className='mt-0.5 text-xs text-muted-foreground'>{date}</p>
      </div>
    </Link>
  );

  return (
    <Card
      className={cn(
        'flex h-full flex-col rounded-xl bg-card p-5 text-card-foreground shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl dark:border dark:border-neutral-700/80 sm:p-6',
        className,
      )}
    >
      <CardHeader className='p-2'>
        <div
          className={cn('w-fit shrink-0 rounded-full p-2.5 sm:p-3', styles.bg)}
        >
          <MainIcon className={cn('size-6 sm:size-7', styles.iconColor)} />
        </div>
        <div className='flex items-start gap-3 sm:gap-4'>
          <div>
            <h3 className='text-lg font-semibold leading-tight text-foreground sm:text-xl'>
              {categoryTitle}
            </h3>
            <p className='text-xs text-muted-foreground sm:text-sm'>
              {itemCount}{' '}
              {itemCount === 1 ? itemUnit.replace(/s$/, '') : itemUnit}{' '}
              available
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {items.slice(0, 2).map(
          (
            item, // Display up to 2 items as per design
          ) => (
            <ListItem key={item.id} {...item} />
          ),
        )}
      </CardContent>
      <CardFooter className='mt-auto flex w-full justify-center border-t border-border/60 p-2'>
        <Link
          href={viewAllLink}
          className='group/link inline-flex items-center text-sm font-medium text-blue-600 transition-colors hover:text-blue-600/80'
        >
          View All {categoryTitle}
        </Link>
      </CardFooter>
    </Card>
  );
};
