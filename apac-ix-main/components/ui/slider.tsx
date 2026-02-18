'use client';

import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';

import { cn } from '@/lib/utils/ui';

export type SliderColor = 'default' | 'orange';

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
    color?: SliderColor;
  }
>(({ className, color = 'default', ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex w-full touch-none select-none items-center',
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track
      className={cn(
        'relative h-1.5 w-full grow overflow-hidden rounded-full',
        color === 'orange' ? 'bg-orange-500/20' : 'bg-primary/20',
      )}
    >
      <SliderPrimitive.Range
        className={cn(
          'absolute h-full',
          color === 'orange' ? 'bg-orange-500' : 'bg-primary',
        )}
      />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      className={cn(
        'block size-4 rounded-full border bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 disabled:pointer-events-none disabled:opacity-50',
        color === 'orange'
          ? 'border-orange-400 focus-visible:ring-orange-500'
          : 'border-primary/50 focus-visible:ring-ring',
      )}
    />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
