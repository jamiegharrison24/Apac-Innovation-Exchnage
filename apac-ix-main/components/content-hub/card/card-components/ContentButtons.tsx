import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils/ui';
import { Loader2, Bookmark, ChevronRight } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';

/* ----------------------------------------------------------------------------
   ContentButton Primitive
   --------------------------------------------------------------------------- */

const contentButtonVariants = cva(
  'inline-flex items-center justify-center rounded-md font-medium transition-colors ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
    'disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary: 'shadow-sm',
        secondary: 'shadow-sm',
        ghost: 'bg-transparent',
        outline: 'border',
        destructive: '',
        link: 'underline-offset-4 hover:underline',
      },
      size: {
        sm: 'px-2.5 py-1.5 text-sm',
        md: 'px-3.5 py-2 text-sm',
        lg: 'px-4 py-2.5 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ContentButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof contentButtonVariants> {
  children?: React.ReactNode;
  icon?: React.ElementType;
  iconPosition?: 'left' | 'right';
  iconOnly?: boolean;
  asChild?: boolean;
  isLoading?: boolean;
  /** Custom Tailwind classes to define color scheme (per-card theme) */
  colorScheme?: string;
}

/**
 * ContentButton
 * ---------------------------------------------------------------------------
 * Flexible, responsive button primitive with variant + size support.
 * - Modes: Text only, Icon + Text, Icon only.
 * - Variants: primary, secondary, ghost, outline, destructive, link.
 * - Sizes: sm, md, lg (scales padding, text size, icon size).
 * - Customizable color scheme per card via `colorScheme`.
 * - Accessible: disabled state, aria-label for icon-only, focus-visible rings.
 */
export const ContentButton = React.forwardRef<
  HTMLButtonElement,
  ContentButtonProps
>(
  (
    {
      children,
      icon: Icon,
      iconPosition = 'left',
      iconOnly = false,
      asChild = false,
      isLoading = false,
      disabled,
      variant,
      size,
      className,
      colorScheme,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';

    // Responsive icon sizing
    const iconSizes: Record<NonNullable<typeof size>, string> = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
    };
    const iconClasses = cn('shrink-0', iconSizes[size ?? 'md']);

    // Build final className
    const finalClasses = cn(
      contentButtonVariants({ variant, size }),
      colorScheme,
      className,
    );

    // Icon-only mode
    if (iconOnly) {
      return (
        <Comp
          ref={ref}
          className={finalClasses}
          aria-label={props['aria-label']}
          disabled={isLoading || disabled}
          {...props}
        >
          {isLoading ? (
            <Loader2 className={cn('animate-spin', iconClasses)} />
          ) : (
            Icon && <Icon className={iconClasses} aria-hidden='true' />
          )}
        </Comp>
      );
    }

    // Text-only or Icon+Text
    return (
      <Comp
        ref={ref}
        className={finalClasses}
        disabled={isLoading || disabled}
        {...props}
      >
        {iconPosition === 'left' && !isLoading && Icon && (
          <Icon
            className={cn(iconClasses, children ? 'mr-2' : '')}
            aria-hidden='true'
          />
        )}
        {isLoading && (
          <Loader2 className={cn('mr-2 animate-spin', iconClasses)} />
        )}
        {children}
        {iconPosition === 'right' && !isLoading && Icon && (
          <Icon
            className={cn(iconClasses, children ? 'ml-2' : '')}
            aria-hidden='true'
          />
        )}
      </Comp>
    );
  },
);

ContentButton.displayName = 'ContentButton';

/* ----------------------------------------------------------------------------
   SaveButton Wrapper
   --------------------------------------------------------------------------- */

export interface SaveButtonProps {
  onToggleSave: () => void;
  isSaved: boolean;
  ariaLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  colorScheme?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * SaveButton
 * ---------------------------------------------------------------------------
 * Wrapper around ContentButton for save/unsave actions.
 * - Always icon-only.
 * - Uses Bookmark icon (filled when saved).
 * - Color scheme/theme is provided by parent card.
 */
export const SaveButton: React.FC<SaveButtonProps> = ({
  onToggleSave,
  isSaved,
  ariaLabel = 'Save',
  size = 'md',
  colorScheme,
  className,
  disabled = false,
}) => {
  return (
    <ContentButton
      onClick={onToggleSave}
      icon={Bookmark}
      iconOnly
      aria-label={ariaLabel}
      variant='ghost'
      size={size}
      disabled={disabled}
      colorScheme={cn(
        colorScheme,
        isSaved ? 'fill-current text-current' : 'fill-transparent',
      )}
      className={className}
    />
  );
};

/* ----------------------------------------------------------------------------
   ActionButton Wrapper (was ReadMoreButton)
   --------------------------------------------------------------------------- */

export interface ActionButtonProps {
  // ⬇️ Accept a standard button click handler (fixes TS error 2322)
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  size?: 'sm' | 'md' | 'lg';
  colorScheme?: string;
  className?: string;
  children?: React.ReactNode; // e.g. "Read More", "View Details", "Watch Now"
}

/**
 * ActionButton
 * ---------------------------------------------------------------------------
 * Wrapper around ContentButton for CTA actions that redirect to detail pages.
 * Examples: "Read More", "View Details", "Watch Now".
 * - Text + right-chevron icon.
 * - Styled like a link by default.
 */
export const ActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  size = 'md',
  colorScheme = 'text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500',
  className,
  children = 'View Details',
}) => {
  return (
    <ContentButton
      onClick={onClick} // now compatible with (e) => { ... }
      icon={ChevronRight}
      iconPosition='right'
      variant='link'
      size={size}
      colorScheme={colorScheme}
      className={cn('h-auto p-0', className)}
    >
      {children}
    </ContentButton>
  );
};
