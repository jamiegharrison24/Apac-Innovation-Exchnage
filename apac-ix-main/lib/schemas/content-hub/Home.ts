import { z } from 'zod';

/**
 * Zod-first schemas & inferred types for Home content hub components.
 *
 * Keep all runtime validation & shared types here so UI components can remain
 * purely presentational. Components should import from this module instead of
 * declaring overlapping types locally.
 */

/* -------------------------------------------------------------------------- */
/*  Enums (as Zod schemas)                                                     */
/* -------------------------------------------------------------------------- */

export const HomeCardSizeSchema = z.enum(['medium', 'small', 'compact']);
export type HomeCardSize = z.infer<typeof HomeCardSizeSchema>;

export const HomeCardVariantSchema = z.enum([
  'news',
  'report',
  'event',
  'media',
]);
export type HomeCardVariant = z.infer<typeof HomeCardVariantSchema>;

/** Convenience readonly arrays (useful for UI controls / storybook args) */
export const HOME_CARD_SIZES = HomeCardSizeSchema.options;
export const HOME_CARD_VARIANTS = HomeCardVariantSchema.options;

/* -------------------------------------------------------------------------- */
/*  Content + Props                                                           */
/* -------------------------------------------------------------------------- */

export const HomeCardContentSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** Optional subtitle/summary shown in some parent contexts */
  excerpt: z.string().optional(),

  /** ISO-8601 or any Date-parsable string; parsed by component helpers */
  publishDate: z.string(),

  /** Image url for the card thumbnail */
  imageUrl: z.string(),
  imageAlt: z.string().optional(),

  /** Destination used by CTA or full-card click depending on size */
  href: z.string(),

  /** Variant-specific metadata (event/media) */
  location: z.string().optional(),
  time: z.string().optional(),
  imageTag: z.string().optional(),
  duration: z.string().optional(),
});
export type HomeCardContent = z.infer<typeof HomeCardContentSchema>;

/**
 * Props shape used by HomeCard. Callback signatures are intentionally generic
 * (string ids, hrefs) to keep UI decoupled from data sources and routers.
 */
export const HomeCardPropsSchema = z.object({
  size: HomeCardSizeSchema,
  variant: HomeCardVariantSchema.optional(),
  content: HomeCardContentSchema,
  className: z.string().optional(),

  // The card may support several actions depending on variant/size.
  isSavedInitial: z.boolean().optional(),
  onSaveClick: z
    .function()
    .args(z.string(), z.boolean())
    .returns(z.void())
    .optional(),
  onActionClick: z
    .function()
    .args(z.string(), z.string())
    .returns(z.void())
    .optional(),
  onDownloadClick: z.function().args(z.string()).returns(z.void()).optional(),
  onAddToCalendarClick: z
    .function()
    .args(z.string())
    .returns(z.void())
    .optional(),
  onShareClick: z.function().args(z.string()).returns(z.void()).optional(),
});
export type HomeCardProps = z.infer<typeof HomeCardPropsSchema>;

/* -------------------------------------------------------------------------- */
/*  Utility Guards                                                            */
/* -------------------------------------------------------------------------- */

/** Safe parse helper for dev-time assertions without throwing in production. */
export function assertValidHomeCardProps(value: unknown): void {
  if (process.env.NODE_ENV === 'production') return;
  const result = HomeCardPropsSchema.safeParse(value);
  if (!result.success) {
    console.error('[HomeCard] Invalid props:', result.error.flatten());
  }
}
