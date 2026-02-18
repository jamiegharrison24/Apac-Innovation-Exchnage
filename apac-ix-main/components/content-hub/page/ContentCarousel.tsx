import React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils/ui';

export interface ContentCarouselProps<T> {
  items: T[];
  children: (item: T, index: number) => React.ReactNode;
  opts?: { align?: 'start' | 'center' | 'end'; loop?: boolean };
  className?: string;
  itemClassName?: string;
}

export function ContentCarousel<T>({
  items,
  children,
  opts = {},
  className,
  itemClassName,
}: ContentCarouselProps<T>) {
  return (
    <Carousel
      opts={{
        align: opts.align ?? 'start',
        loop: opts.loop ?? items.length > 1,
      }}
      className={cn('group relative w-full', className)}
    >
      {/* equal side gutters */}
      <CarouselContent className='-mx-2 md:-mx-4'>
        {items.map((item, index) => (
          <CarouselItem
            key={index}
            className={cn(
              // 1 on mobile, 2 on sm/md, 4 on lg+, tweak here if needed
              'basis-full px-2 sm:basis-1/2 md:basis-1/2 md:px-4 lg:basis-1/4 xl:basis-1/4',
              itemClassName,
            )}
          >
            <div className='h-full'>{children(item, index)}</div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselPrevious
        className={cn(
          'absolute left-0 top-1/2 z-10 -translate-x-3 -translate-y-1/2 rounded-full',
          'bg-card/80 opacity-0 shadow-md backdrop-blur-sm transition-opacity duration-300 hover:bg-card',
          'disabled:invisible group-hover:opacity-100',
        )}
      />
      <CarouselNext
        className={cn(
          'absolute right-0 top-1/2 z-10 -translate-y-1/2 translate-x-3 rounded-full',
          'bg-card/80 opacity-0 shadow-md backdrop-blur-sm transition-opacity duration-300 hover:bg-card',
          'disabled:invisible group-hover:opacity-100',
        )}
      />
    </Carousel>
  );
}
