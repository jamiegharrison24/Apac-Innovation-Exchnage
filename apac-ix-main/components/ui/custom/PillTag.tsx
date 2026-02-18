'use client';

import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import { motion } from 'framer-motion';

// Unified variant system for consistency
export type PillTagVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'solid';
export type PillTagSize = 'sm' | 'md' | 'lg';
export type PillTagColor =
  | 'default'
  | 'purple'
  | 'blue'
  | 'green'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'gray';

export interface PillTagProps {
  children: React.ReactNode;
  variant?: PillTagVariant;
  size?: PillTagSize;
  color?: PillTagColor;
  icon?: React.ReactNode;
  onRemove?: () => void;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  animate?: boolean;
  /**
   * Truncate the tag text with ellipsis to avoid overflow in tight spaces.
   * Applies a sane max-width that expands on larger screens.
   */
  truncate?: boolean;
}

const iconSizeClasses: Record<PillTagSize, string> = {
  sm: 'size-3',
  md: 'size-3.5',
  lg: 'size-4',
};

// Responsive adjustments per size (xs → sm → md) using static Tailwind classes
const responsiveSizeClasses: Record<PillTagSize, string> = {
  // Very compact on xs; modest growth on sm; keep small on md
  sm: 'px-1.5 py-0.5 text-[10px] gap-1 sm:px-2 sm:text-xs md:px-2.5 md:py-1 md:text-xs',
  // Slightly larger than sm but still compact on md
  md: 'px-2 py-0.5 text-xs gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs md:px-2.5 md:py-1 md:text-sm',
  // Reduce lg growth so it doesn’t get too chunky on md screens
  lg: 'px-2.5 py-1 text-sm gap-2 sm:px-3 sm:py-1.5 sm:text-sm md:px-3 md:py-1.5 md:text-base',
};

const responsiveIconSizeClasses: Record<PillTagSize, string> = {
  sm: 'size-3', // same on xs
  md: 'size-3 sm:size-3.5 md:size-3.5',
  lg: 'size-3.5 sm:size-4 md:size-4',
};

// Consistent color system matching the app's design
const colorClasses: Record<PillTagVariant, Record<PillTagColor, string>> = {
  default: {
    default: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
    purple: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
    blue: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    green: 'bg-green-100 text-green-700 hover:bg-green-200',
    red: 'bg-red-100 text-red-700 hover:bg-red-200',
    orange: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
    yellow: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200',
    gray: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  },
  secondary: {
    default: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    green: 'bg-green-50 text-green-600 hover:bg-green-100',
    red: 'bg-red-50 text-red-600 hover:bg-red-100',
    orange: 'bg-orange-50 text-orange-600 hover:bg-orange-100',
    yellow: 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100',
    gray: 'bg-gray-50 text-gray-600 hover:bg-gray-100',
  },
  outline: {
    default: 'border border-purple-200 text-purple-700 hover:bg-purple-50',
    purple: 'border border-purple-200 text-purple-700 hover:bg-purple-50',
    blue: 'border border-blue-200 text-blue-700 hover:bg-blue-50',
    green: 'border border-green-200 text-green-700 hover:bg-green-50',
    red: 'border border-red-200 text-red-700 hover:bg-red-50',
    orange: 'border border-orange-200 text-orange-700 hover:bg-orange-50',
    yellow: 'border border-yellow-200 text-yellow-700 hover:bg-yellow-50',
    gray: 'border border-gray-200 text-gray-700 hover:bg-gray-50',
  },
  ghost: {
    default: 'text-purple-700 hover:bg-purple-50',
    purple: 'text-purple-700 hover:bg-purple-50',
    blue: 'text-blue-700 hover:bg-blue-50',
    green: 'text-green-700 hover:bg-green-50',
    red: 'text-red-700 hover:bg-red-50',
    orange: 'text-orange-700 hover:bg-orange-50',
    yellow: 'text-yellow-700 hover:bg-yellow-50',
    gray: 'text-gray-700 hover:bg-gray-50',
  },
  solid: {
    default: 'bg-purple-500 text-white hover:bg-purple-600',
    purple: 'bg-purple-500 text-white hover:bg-purple-600',
    blue: 'bg-blue-500 text-white hover:bg-blue-600',
    green: 'bg-green-500 text-white hover:bg-green-600',
    red: 'bg-red-500 text-white hover:bg-red-600',
    orange: 'bg-orange-500 text-white hover:bg-orange-600',
    yellow: 'bg-yellow-500 text-white hover:bg-yellow-600',
    gray: 'bg-gray-600 text-white hover:bg-gray-700',
  },
};

const ringColors: Record<PillTagColor, string> = {
  default: 'ring-purple-500',
  purple: 'ring-purple-500',
  blue: 'ring-blue-500',
  green: 'ring-green-500',
  red: 'ring-red-500',
  orange: 'ring-orange-500',
  yellow: 'ring-yellow-500',
  gray: 'ring-gray-500',
};

export const PillTag = React.forwardRef<HTMLDivElement, PillTagProps>(
  (
    {
      children,
      variant = 'default',
      size = 'md',
      color = 'default',
      icon,
      onRemove,
      onClick,
      selected = false,
      disabled = false,
      className,
      animate = true,
      truncate = false,
    },
    ref,
  ) => {
    const isInteractive = !!(onClick || onRemove);
    const Component = isInteractive ? 'button' : 'div';

    const baseClasses = cn(
      'inline-flex items-center justify-center rounded-full font-medium transition-all duration-200',
      responsiveSizeClasses[size],
      colorClasses[variant][color],
      {
        'cursor-pointer': isInteractive && !disabled,
        'cursor-default': !isInteractive || disabled,
        'opacity-50 cursor-not-allowed': disabled,
        'ring-2 ring-offset-1': selected,
      },
      selected ? ringColors[color] : undefined,
      className,
    );

    const content = (
      <>
        {icon && (
          <span className={cn('shrink-0', responsiveIconSizeClasses[size])}>
            {React.isValidElement(icon)
              ? React.cloneElement(
                  icon as React.ReactElement<{ className?: string }>,
                  {
                    className: cn(
                      'size-full',
                      (icon.props as { className?: string }).className,
                    ),
                  },
                )
              : icon}
          </span>
        )}
        <span
          className={cn(
            truncate
              ? 'max-w-[9ch] truncate sm:max-w-none'
              : 'whitespace-nowrap',
          )}
        >
          {children}
        </span>
        {onRemove && (
          <button
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            disabled={disabled}
            className={cn(
              '-mr-1 ml-0.5 shrink-0 rounded-full p-0.5',
              'transition-colors hover:bg-black/10',
              iconSizeClasses[size],
            )}
            aria-label='Remove'
          >
            <X className='size-full' />
          </button>
        )}
      </>
    );

    const tag = (
      <Component
        {...(ref
          ? { ref: ref as React.Ref<HTMLButtonElement & HTMLDivElement> }
          : {})}
        className={baseClasses}
        onClick={onClick}
        disabled={disabled}
        type={isInteractive ? 'button' : undefined}
      >
        {content}
      </Component>
    );

    if (animate) {
      return (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className='inline-block'
        >
          {tag}
        </motion.div>
      );
    }

    return tag;
  },
);

PillTag.displayName = 'PillTag';
