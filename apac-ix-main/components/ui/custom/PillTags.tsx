'use client';

import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import { motion, AnimatePresence } from 'framer-motion';

// Define the Category type to include 'default' (keeping for backward compatibility)
export type PillCategory = 'default' | 'news' | 'report' | 'event' | 'media';

// New unified color system for consistency
export type PillColor =
  | 'default'
  | 'purple'
  | 'blue'
  | 'green'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'gray';

export interface PillTagProps {
  text: string;
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  category?: PillCategory; // Kept for backward compatibility
  color?: PillColor; // New color prop for better control
  className?: string;
  onClick?: () => void;
  onRemove?: () => void; // New prop for removable tags
  selected?: boolean; // New prop for selected state
  disabled?: boolean; // New prop for disabled state
  animate?: boolean; // New prop to control animations
}

export const PillTag: React.FC<PillTagProps> = ({
  text,
  size = 'medium',
  icon,
  variant = 'secondary',
  category = 'default', // Default category for backward compatibility
  color, // New color system takes precedence over category
  className,
  onClick,
  onRemove,
  selected = false,
  disabled = false,
  animate = false,
}) => {
  // Size variants for the tag itself
  const sizeClasses = {
    small: 'px-2.5 py-0.5 text-xs gap-1',
    medium: 'px-3 py-1 text-sm gap-1.5',
    large: 'px-4 py-1.5 text-base gap-2',
  };

  // Size variants for the icon container
  const iconSizeClasses = {
    small: 'size-3',
    medium: 'size-3.5',
    large: 'size-4',
  };

  // Backward compatible category-based colors
  const categoryColors: Record<PillCategory, PillColor> = {
    default: 'purple',
    news: 'red',
    report: 'blue',
    event: 'green',
    media: 'orange',
  };

  // Determine which color to use (new color prop takes precedence)
  const effectiveColor = color || categoryColors[category] || 'default';

  // New unified color classes for consistency across the app
  const colorClasses: Record<
    'primary' | 'secondary' | 'outline',
    Record<PillColor, string>
  > = {
    primary: {
      default: 'bg-purple-600 text-white hover:bg-purple-700',
      purple: 'bg-purple-600 text-white hover:bg-purple-700',
      blue: 'bg-blue-600 text-white hover:bg-blue-700',
      green: 'bg-green-600 text-white hover:bg-green-700',
      red: 'bg-red-600 text-white hover:bg-red-700',
      orange: 'bg-orange-600 text-white hover:bg-orange-700',
      yellow: 'bg-yellow-600 text-white hover:bg-yellow-700',
      gray: 'bg-gray-600 text-white hover:bg-gray-700',
    },
    secondary: {
      default: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
      purple: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
      blue: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
      green: 'bg-green-100 text-green-700 hover:bg-green-200',
      red: 'bg-red-100 text-red-700 hover:bg-red-200',
      orange: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
      yellow: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200',
      gray: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
    },
    outline: {
      default: 'border border-purple-300 text-purple-700 hover:bg-purple-50',
      purple: 'border border-purple-300 text-purple-700 hover:bg-purple-50',
      blue: 'border border-blue-300 text-blue-700 hover:bg-blue-50',
      green: 'border border-green-300 text-green-700 hover:bg-green-50',
      red: 'border border-red-300 text-red-700 hover:bg-red-50',
      orange: 'border border-orange-300 text-orange-700 hover:bg-orange-50',
      yellow: 'border border-yellow-300 text-yellow-700 hover:bg-yellow-50',
      gray: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
    },
  };

  const styleByVariant = colorClasses[variant][effectiveColor];

  const tagClasses = cn(
    'inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium transition-all duration-200',
    sizeClasses[size],
    styleByVariant,
    {
      'cursor-pointer': onClick && !disabled,
      'cursor-default': !onClick || disabled,
      'opacity-50 cursor-not-allowed': disabled,
      'ring-2 ring-purple-500 ring-offset-1': selected,
    },
    className,
  );

  // Render the icon if provided and valid
  const renderIcon = () => {
    if (!icon || !React.isValidElement(icon)) return null;
    const iconElement = icon as React.ReactElement<{ className?: string }>;
    return (
      <span
        className={cn(
          'flex shrink-0 items-center justify-center',
          iconSizeClasses[size],
        )}
      >
        {/* Clone the icon to apply consistent sizing classes */}
        {React.cloneElement(iconElement, {
          className: cn('size-full', iconElement.props.className),
        })}
      </span>
    );
  };

  // Render remove button if onRemove is provided
  const renderRemoveButton = () => {
    if (!onRemove) return null;
    return (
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
    );
  };

  // Only use button element when there's onClick but no onRemove
  const Component = onClick && !onRemove ? 'button' : 'div';

  // Add button-specific props only if it's actually a button
  const interactiveProps =
    onClick && !onRemove
      ? {
          type: 'button' as const,
          onClick: onClick || undefined,
          disabled,
        }
      : onClick && onRemove
        ? {
            onClick: onClick || undefined,
            role: 'button' as const,
            tabIndex: disabled ? -1 : 0,
            'aria-disabled': disabled,
          }
        : {};

  const tag = (
    <Component className={tagClasses} {...interactiveProps}>
      {renderIcon()}
      <span className='shrink-0'>{text}</span>
      {renderRemoveButton()}
    </Component>
  );

  // Wrap with animation if requested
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
};

// New companion component for rendering lists of tags
export interface PillTagListProps {
  items: Array<{
    id: string;
    text: string;
    icon?: React.ReactNode;
  }>;
  size?: PillTagProps['size'];
  variant?: PillTagProps['variant'];
  color?: PillColor;
  onRemove?: (id: string) => void;
  onClick?: (id: string) => void;
  selectedIds?: string[];
  disabled?: boolean;
  className?: string;
  tagClassName?: string;
  animate?: boolean;
  maxItems?: number;
  showCount?: boolean;
}

export const PillTagList: React.FC<PillTagListProps> = ({
  items,
  size = 'medium',
  variant = 'secondary',
  color = 'default',
  onRemove,
  onClick,
  selectedIds = [],
  disabled = false,
  className,
  tagClassName,
  animate = false,
  maxItems,
  showCount = true,
}) => {
  const displayItems = maxItems ? items.slice(0, maxItems) : items;
  const remainingCount =
    maxItems && items.length > maxItems ? items.length - maxItems : 0;

  if (animate) {
    return (
      <div className={cn('flex flex-wrap gap-2', className)}>
        <AnimatePresence mode='popLayout'>
          {displayItems.map((item) => (
            <PillTag
              key={item.id}
              text={item.text}
              size={size}
              variant={variant}
              color={color}
              icon={item.icon}
              onRemove={onRemove ? () => onRemove(item.id) : undefined}
              onClick={onClick ? () => onClick(item.id) : undefined}
              selected={selectedIds.includes(item.id)}
              disabled={disabled}
              className={tagClassName}
              animate={animate}
            />
          ))}
          {showCount && remainingCount > 0 && (
            <PillTag
              key='more-count'
              text={`+${remainingCount} more`}
              size={size}
              variant='secondary'
              color='gray'
              disabled={disabled}
              className={tagClassName}
              animate={animate}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {displayItems.map((item) => (
        <PillTag
          key={item.id}
          text={item.text}
          size={size}
          variant={variant}
          color={color}
          icon={item.icon}
          onRemove={onRemove ? () => onRemove(item.id) : undefined}
          onClick={onClick ? () => onClick(item.id) : undefined}
          selected={selectedIds.includes(item.id)}
          disabled={disabled}
          className={tagClassName}
          animate={false}
        />
      ))}
      {showCount && remainingCount > 0 && (
        <PillTag
          text={`+${remainingCount} more`}
          size={size}
          variant='secondary'
          color='gray'
          disabled={disabled}
          className={tagClassName}
          animate={false}
        />
      )}
    </div>
  );
};

// Helper function to convert string array to items format
export const stringArrayToItems = (strings: string[]) => {
  return strings.map((str) => ({
    id: str,
    text: str,
  }));
};
