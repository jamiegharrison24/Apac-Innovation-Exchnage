import { z } from 'zod';

// Accept absolute URLs OR root-relative paths ("/...").
const UrlOrRootPath = z.union([
  z.string().url(),
  z.string().regex(/^\/(?!\/)/, 'must be an absolute URL or start with "/"'),
]);

// Accept full RFC3339 datetimes OR plain YYYY-MM-DD dates.
const IsoDateOrDateOnly = z.union([
  z.string().datetime(), // e.g. "2025-03-15T00:00:00Z"
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
]);

export const HeroImageSchema = z.object({
  url: UrlOrRootPath,
  alt: z.string().min(1),
});

export const AuthorSchema = z.object({
  name: z.string(),
  title: z.string().optional(),
  organization: z.string().optional(),
  avatar: z.string().optional(),
});

export const RelatedArticleSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: IsoDateOrDateOnly,
  summary: z.string().optional(),
  imageUrl: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const NewsArticleSchema = z
  .object({
    id: z.string(),
    date: IsoDateOrDateOnly,
    title: z.string(),
    summary: z.string(),
    readTime: z.string().optional(),
    tags: z.array(z.string()).default([]),
    heroImage: HeroImageSchema.optional(),
    content: z.string(),
    author: AuthorSchema.optional(),
    authorId: z.string().optional(),
    related: z.array(RelatedArticleSchema).optional(),
    category: z.string().optional(),
    sourceUrl: z.string().url().optional(),
    updatedAt: IsoDateOrDateOnly.optional(),
  })
  .strict();

export type NewsArticle = z.infer<typeof NewsArticleSchema>;
