import { cva } from 'class-variance-authority';

// -----------------------------------------------------------------------------
// Types & Defaults
// -----------------------------------------------------------------------------

type Size = 'small' | 'medium' | 'large' | 'xl';
const DEFAULT_SIZE: Size = 'medium';
const defaultConfig = { defaultVariants: { size: DEFAULT_SIZE } };

// -----------------------------------------------------------------------------
// Variant Definitions
// -----------------------------------------------------------------------------

/**
 * Main content wrapper inside the text block of a card.
 */
export const cardInfoSlotInternalLayoutVariants = cva(
  'flex flex-col size-full justify-between',
  {
    variants: {
      size: {
        small: 'gap-1 p-3',
        medium: 'gap-2 p-3 md:p-4',
        large: 'gap-2.5 p-4 md:p-5',
        xl: 'gap-3 p-4 md:p-6',
      },
    },
    ...defaultConfig,
  },
);

/**
 * Title — Establishes a base font size and scales it up.
 * Always clamped to 2 lines with a 'snug' line height (~1.375).
 */
export const cardTitleVariants = cva(
  'font-semibold w-full line-clamp-2 break-words leading-snug',
  {
    variants: {
      size: {
        small: 'text-[13px] md:text-sm lg:text-base', // 13px -> 14px -> 16px
        medium: 'text-sm md:text-base lg:text-lg', // 14px -> 16px -> 18px
        large: 'text-base md:text-lg lg:text-xl xl:text-2xl', // 16px -> 18px -> 20px -> 24px
        xl: 'text-lg md:text-xl lg:text-2xl xl:text-4xl', // 18px -> 20px -> 24px -> 36px
      },
    },
    ...defaultConfig,
  },
);

/**
 * A container for the title that sets a minimum height precisely calculated
 * to hold two lines of text based on the font sizes in cardTitleVariants.
 */
export const titleBlockMinHeightVariants = cva('', {
  variants: {
    size: {
      small: 'min-h-[2.25rem] md:min-h-[2.5rem] lg:min-h-[2.75rem]',
      medium: 'min-h-[2.5rem] md:min-h-[2.75rem] lg:min-h-[3.25rem]',
      large:
        'min-h-[2.75rem] md:min-h-[3.25rem] lg:min-h-[3.5rem] xl:min-h-[4.25rem]',
      xl: 'min-h-[3.25rem] md:min-h-[3.5rem] lg:min-h-[4.25rem] xl:min-h-[6.25rem]',
    },
  },
  ...defaultConfig,
});

/**
 * Description/Summary — Responsive text, always clamped to 3 rows.
 * Uses a standard line-height of 1.5.
 */
export const descriptionVariants = cva(
  'text-muted-foreground w-full line-clamp-3 break-words',
  {
    variants: {
      size: {
        small: 'text-xs md:text-sm',
        medium: 'text-sm md:text-base',
        large: 'text-sm md:text-base lg:text-lg',
        xl: 'text-base md:text-lg',
      },
    },
    ...defaultConfig,
  },
);

/**
 * A container for the description that sets a minimum height precisely calculated
 * to hold three lines of text based on the font sizes in descriptionVariants.
 */
export const descriptionBlockMinHeightVariants = cva('', {
  variants: {
    size: {
      // Calculated for 3 lines of text with a 1.5 line-height.
      small: 'min-h-[3.5rem] md:min-h-[4rem]',
      medium: 'min-h-[4rem] md:min-h-[4.5rem]',
      large: 'min-h-[4rem] md:min-h-[4.5rem] lg:min-h-[5rem]',
      xl: 'min-h-[4.5rem] md:min-h-[5rem]',
    },
  },
  ...defaultConfig,
});

/**
 * Date/metadata — Single line, smaller text.
 */
export const dateVariants = cva('text-muted-foreground w-full truncate', {
  variants: {
    size: {
      small: 'text-xs mb-0.5',
      medium: 'text-xs sm:text-sm mb-0.5',
      large: 'text-sm mb-1',
      xl: 'text-sm sm:text-base mb-1',
    },
  },
  ...defaultConfig,
});

/**
 * Footer — Contains actions like buttons or links.
 */
export const cardFooterVariants = cva('flex items-center w-full', {
  variants: {
    size: {
      small: 'pt-1',
      medium: 'pt-2',
      large: 'pt-2.5',
      xl: 'pt-3',
    },
  },
  ...defaultConfig,
});
