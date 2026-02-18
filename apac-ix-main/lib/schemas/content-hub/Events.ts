// src/types/content-hub/Event.ts
import { z } from 'zod';

/* --------------------------------- Helpers -------------------------------- */

const UrlOrRootPath = z.union([
  z.string().url(),
  z.string().regex(/^\/(?!\/)/, 'must be an absolute URL or start with "/"'),
]);

const IsoDateOrDateOnly = z.union([
  z.string().datetime(), // e.g. "2025-05-20T14:00:00Z"
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
]);

/* --------------------------------- Enums ---------------------------------- */

export const EventStatusSchema = z.enum([
  'scheduled',
  'postponed',
  'canceled',
  'completed',
]);

export const EventFormatSchema = z.enum(['in_person', 'online', 'hybrid']);

/* ------------------------------ Sub-schemas ------------------------------- */

export const EventCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const EventScheduleSchema = z.object({
  start: IsoDateOrDateOnly,
  end: IsoDateOrDateOnly.optional(),
  timeZone: z.string(), // IANA, e.g., "Australia/Sydney"
});

export const EventLocationSchema = z.object({
  display: z.string(),

  // In-person fields (optional)
  venueName: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  mapUrl: UrlOrRootPath.optional(),
  mapImageUrl: UrlOrRootPath.optional(),

  // Online fields (optional)
  platformName: z.string().optional(),
  joinUrl: UrlOrRootPath.optional(),
});

export const EventCtaSchema = z.object({
  registerUrl: UrlOrRootPath.optional(),
  registerLabel: z.string().optional(),
});

export const EventCountsSchema = z.object({
  attendees: z.number().int().nonnegative(),
  capacity: z.number().int().nonnegative(),
  spotsLeft: z.number().int().nonnegative(),
});

export const EventSpeakerSchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string().optional(),
  organization: z.string().optional(),
  avatarUrl: UrlOrRootPath.optional(), // optional if you add this later
});

export const EventFAQSchema = z.object({
  id: z.string(),
  question: z.string(),
  answerHtml: z.string(), // API sends HTML
});

export const EventSimilarSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  startsAt: IsoDateOrDateOnly,
  imageUrl: UrlOrRootPath.optional(),
  status: EventStatusSchema,
});

/* ---------------------------------- Main ---------------------------------- */

export const EventSchema = z
  .object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    category: EventCategorySchema.optional(), // API can omit category

    schedule: EventScheduleSchema,
    status: EventStatusSchema,
    format: EventFormatSchema,
    location: EventLocationSchema,

    summary: z.string(),
    descriptionHtml: z.string(),
    imageUrl: UrlOrRootPath,

    cta: EventCtaSchema.optional(),
    counts: EventCountsSchema,

    tags: z.array(z.string()).default([]),
    keyHighlights: z.array(z.string()).default([]),
    communityFocus: z.array(z.string()).default([]),
    benefits: z.array(z.string()).default([]),

    speakers: z.array(EventSpeakerSchema).default([]),
    faqs: z.array(EventFAQSchema).default([]),

    similarEvents: z.array(EventSimilarSchema).default([]),

    createdAt: z.string().datetime().optional(),
    updatedAt: z.string().datetime().optional(),
  })
  .strict();

export type Event = z.infer<typeof EventSchema>;
export type EventCategory = z.infer<typeof EventCategorySchema>;
export type EventSchedule = z.infer<typeof EventScheduleSchema>;
export type EventLocation = z.infer<typeof EventLocationSchema>;
export type EventCta = z.infer<typeof EventCtaSchema>;
export type EventCounts = z.infer<typeof EventCountsSchema>;
export type EventSpeaker = z.infer<typeof EventSpeakerSchema>;
export type EventFAQ = z.infer<typeof EventFAQSchema>;
export type EventSimilar = z.infer<typeof EventSimilarSchema>;
export type EventStatus = z.infer<typeof EventStatusSchema>;
export type EventFormat = z.infer<typeof EventFormatSchema>;
