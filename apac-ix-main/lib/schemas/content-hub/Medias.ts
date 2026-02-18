/**
 * Media content types and schemas.
 *
 * This module defines Zod schemas and TypeScript types for media content used
 * across listing cards and detail pages. The schemas allow validating data at
 * runtime (e.g., when consuming mock data or external APIs) while providing
 * strong static types for components.
 */
import { z } from 'zod';

// Helpers kept consistent with other content types
/**
 * Accepts either an absolute URL (https://) or a root-relative path (/...)
 * to support both remote and local images/assets.
 */
export const UrlOrRootPath = z.union([
  z.string().url(),
  z.string().regex(/^\/(?!\/)/, 'must be an absolute URL or start with "/"'),
]);

/**
 * Flexible date: either a full ISO datetime or YYYY-MM-DD string.
 */
export const IsoDateOrDateOnly = z.union([
  z.string().datetime(),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
]);

/**
 * Media type/kind used across mocks and pages.
 * Includes 'video' and 'audio' for backwards compatibility with existing data.
 */
export const MediaTypeSchema = z.enum([
  'training',
  'interview',
  'webinar',
  'presentation',
  'podcast',
  'lesson',
  'other',
  'video',
  'audio',
]);
export type MediaTypes = z.infer<typeof MediaTypeSchema>;

/**
 * Thumbnail can be a plain URL/root-path string, or an object with url+alt.
 */
export const ThumbnailSchema = z.union([
  UrlOrRootPath,
  z.object({ url: UrlOrRootPath, alt: z.string().optional() }),
]);

/**
 * Card/listing media item (data only).
 *
 * Use MediaCardItemSchema.safeParse(data) to validate external inputs before
 * passing to UI components.
 */
export const MediaCardItemSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    duration: z.string(),
    thumbnail: ThumbnailSchema.optional(),
    thumbnailAlt: z.string().optional(),
    type: MediaTypeSchema,
    category: z
      .enum(['training', 'interview', 'webinar', 'presentation'])
      .optional(),
    trending: z.boolean().optional(),
    trendingRank: z.number().int().positive().optional(),
    featured: z.boolean().optional(),
    publishedAt: IsoDateOrDateOnly.optional(),
    author: z.string().optional(),
    views: z.union([z.string(), z.number()]).optional(),
    tags: z.array(z.string()).optional(),
  })
  .strict();
export type MediaCardItem = z.infer<typeof MediaCardItemSchema>;

/**
 * Detailed media item (data only) used by the Media detail page.
 */
export const MediaDetailedItemSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    duration: z.string(),
    thumbnail: ThumbnailSchema,
    type: MediaTypeSchema,
    category: MediaTypeSchema.optional(),
    statistics: z
      .object({
        views: z.number().int().nonnegative(),
        likes: z.number().int().nonnegative(),
      })
      .optional(),
    meta: z
      .object({
        trending: z.boolean().optional(),
        trendingRank: z.number().int().positive().optional(),
        featured: z.boolean().optional(),
      })
      .optional(),
    publishedAt: IsoDateOrDateOnly,
    author: z.string(),
    views: z.union([z.string(), z.number()]).optional(),
    tags: z.array(z.string()).optional(),
    videoUrl: z.string().url(),
    relatedMedia: z.array(MediaCardItemSchema).optional(),
  })
  .strict();
export type MediaDetailedItem = z.infer<typeof MediaDetailedItemSchema>;

/**
 * Props for the MediaCard component. The 'media' payload should be validated
 * externally (e.g., via MediaCardItemSchema) when sourced from APIs.
 */
export interface MediaCardProps {
  variant?: 'hero' | 'medium' | 'small';
  media?: MediaCardItem;
  className?: string;
  index?: number;
  onSaveClick?: (mediaId: string) => void;
  onWatchClick?: (mediaId: string) => void;
  onShareClick?: (mediaId: string) => void;
}

/**
 * Props for the Media detail view composition. Similar to the card props, the
 * 'media' payload can be validated with MediaDetailedItemSchema when coming
 * from external sources.
 */
export interface MediaDetailedProps {
  media?: MediaDetailedItem;
  className?: string;
  index?: number;
  onSaveClick?: (mediaId: string) => void;
  onWatchClick?: (mediaId: string) => void;
  onShareClick?: (mediaId: string) => void;
}
