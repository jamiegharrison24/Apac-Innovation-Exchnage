// types/content-hub/Report.ts
import { z } from 'zod';

/* --------------------------------- Helpers -------------------------------- */

export const UrlOrRootPath = z.union([
  z.string().url(),
  z.string().regex(/^\/(?!\/)/, 'must be an absolute URL or start with "/"'),
]);

export const IsoDateOrDateOnly = z.union([
  z.string().datetime(), // e.g. "2025-08-12T03:31:19.299Z"
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
]);

export const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'kebab-case slug');

/* ------------------------------ Sub-schemas ------------------------------- */

export const ReportVisualizationSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['chart', 'graph', 'table', 'image']),
  description: z.string().optional(),
  dataSource: z.string().optional(),
});

export const ReportSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(), // HTML string from API
  visualizations: z.array(ReportVisualizationSchema).optional(),
});

export const ReportStatsSchema = z.object({
  downloads: z.number().int().nonnegative(),
  views: z.number().int().nonnegative(),
  shares: z.number().int().nonnegative(),
  readingTime: z.string(), // e.g. "4 min read"
  lastUpdated: IsoDateOrDateOnly,
});

export const ReportCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const ReportAuthorSchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string().optional(),
  organization: z.string().optional(),
  // avatarUrl, initials, etc. can be added later if/when present in the API
});

/* --------------------------------- Report --------------------------------- */

export const ReportSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    slug: Slug,
    category: ReportCategorySchema,
    date: IsoDateOrDateOnly,
    formattedDate: z.string().optional(), // optional; not always present
    summary: z.string(),
    pageCount: z.number().int().positive(),
    coverImage: UrlOrRootPath.optional(), // used on listing cards
    downloadUrl: UrlOrRootPath.optional(),

    authors: z.array(ReportAuthorSchema), // inline author objects (ordered)

    sections: z.array(ReportSectionSchema).min(1),
    tags: z.array(z.string()).default([]),

    stats: ReportStatsSchema,
    keyFindings: z.array(z.string()).default([]),
  })
  .strict();

export type Report = z.infer<typeof ReportSchema>;
export type ReportSection = z.infer<typeof ReportSectionSchema>;
export type ReportVisualization = z.infer<typeof ReportVisualizationSchema>;
export type ReportStats = z.infer<typeof ReportStatsSchema>;
export type ReportCategory = z.infer<typeof ReportCategorySchema>;
export type ReportAuthor = z.infer<typeof ReportAuthorSchema>;
