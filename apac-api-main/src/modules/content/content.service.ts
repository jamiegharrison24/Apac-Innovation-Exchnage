import { Prisma, EventFormat, EventStatus } from '@prisma/client';
import prisma from '../../prisma/client';

/* -------------------- COURSES -------------------- */

export const getLatestCourses = async (n: number) => {
  return prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    take: n,
    include: {
      skills: { select: { skill: { select: { id: true, name: true } } } },
    },
  });
};

export const getCourseById = async (id: string) => {
  return prisma.course.findUnique({
    where: { id },
    include: {
      skills: { select: { skill: { select: { id: true, name: true } } } },
    },
  });
};

/* ------------------------- NEWS -------------------------- */
/** Include only what we need; keep it strongly typed */
export const baseNewsInclude = {
  author: {
    select: {
      name: true,
      title: true,
      avatar: true,
      organization: true,
    },
  },
  skills: {
    include: {
      skill: { select: { id: true, name: true } },
    },
  },
  relatedArticles: {
    select: {
      id: true,
      title: true,
      date: true,
      summary: true,
      heroImageUrl: true,
      tags: true,
    },
  },
  relatedBy: {
    select: {
      id: true,
      title: true,
      date: true,
      summary: true,
      heroImageUrl: true,
      tags: true,
    },
  },
} as const satisfies Prisma.NewsArticleInclude;

type NewsWithRelations = Prisma.NewsArticleGetPayload<{
  include: typeof baseNewsInclude;
}>;

/** Simple HTML→text converter for previews & detail page paragraphs (Option A) */
function decodeHtml(input: string): string {
  return input
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)));
}

function htmlToPlainText(html: string): string {
  let s = html;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  s = s.replace(/<\/p>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n').replace(/<\/li>/gi, '\n');
  s = s.replace(/<[^>]+>/g, '');
  s = decodeHtml(s);
  s = s.replace(/\r/g, '').replace(/\t/g, ' ');
  s = s.replace(/[ \u00A0]+/g, ' ');
  s = s.replace(/\n{3,}/g, '\n\n').trim();
  return s;
}

/** Your provided transformer (kept verbatim) */
const transformNewsToArticle = (news: NewsWithRelations) => {
  const contentText = htmlToPlainText(news.content);
  const wordCount = contentText.split(/\s+/).filter(Boolean).length;

  const mergedRelated = [
    ...(news.relatedArticles ?? []),
    ...(news.relatedBy ?? []),
  ];
  const seen = new Set<string>();
  const related = mergedRelated
    .filter(r => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    })
    .map(r => ({
      id: r.id,
      title: r.title,
      date: r.date.toISOString(),
      summary: r.summary,
      imageUrl: r.heroImageUrl ?? '',
      tags: r.tags ?? [],
    }));

  return {
    id: news.id,
    title: news.title,
    date: news.createdAt.toISOString(),
    heroImage: {url: news.heroImageUrl ?? '', alt: news.heroImageAlt ?? ''},
    content: news.content,
    summary:
      news.summary ??
      (contentText.length > 150 ? contentText.slice(0, 150) + '...' : contentText),
    tags: news.skills.map((s) => s.skill.name),
    readTime: news.readTime ?? `${Math.ceil(wordCount / 200)} min read`,
    author: news.author
      ? {
          name: news.author.name,
          title: news.author.title ?? '',
          avatar: news.author.avatar ?? '',
          organization: news.author.organization ?? '',
        }
      : undefined,
    related,
  };
};

export const getNews = async (n: number) => {
  const rows = await prisma.newsArticle.findMany({
    orderBy: { date: 'desc' }, // change to { createdAt: 'desc' } if you prefer
    take: n,
    include: baseNewsInclude,
  });
  return rows.map(transformNewsToArticle);
};

/** Fetch latest by `date` (or `createdAt` if that’s your source of truth) */
export const getLatestNews = async (n: number) => {
  const rows = await prisma.newsArticle.findMany({
    orderBy: { date: 'desc' }, // change to { createdAt: 'desc' } if you prefer
    take: n,
    include: baseNewsInclude,
  });
  return rows.map(transformNewsToArticle);
};

/** Placeholder "top" feed — until you add a scoring signal, use recency */
export const getTopNews = async (n = 20) => {
  const rows = await prisma.newsArticle.findMany({
    orderBy: { date: 'desc' },
    take: n,
    include: baseNewsInclude,
  });
  return rows.map(transformNewsToArticle);
};

export const getEditorsPickNews = async (n = 20) => {
  const rows = await prisma.newsArticle.findMany({
    orderBy: { date: 'desc' },
    take: n,
    include: baseNewsInclude,
  });
  return rows.map(transformNewsToArticle);
};

/** Get a single article by id */
export const getNewsById = async (id: string) => {
  const row = await prisma.newsArticle.findUnique({
    where: { id },
    include: baseNewsInclude,
  });
  return row ? transformNewsToArticle(row) : null;
};

/** Optional: unified feed switcher (keeps your previous API shape) */
export const getNewsFeed = async (opts: { channel?: string; limit?: number }) => {
  const channel = (opts.channel ?? 'latest').toLowerCase();
  const limit = Math.min(Math.max(opts.limit ?? 20, 1), 50);
  switch (channel) {
    case 'latest':
      return getLatestNews(limit);
    case 'top':
    case 'top-stories':
      return getTopNews(limit);
    case 'editors-pick':
    case 'editor-pick':
    case 'for-you':
    default:
      return getLatestNews(limit);
  }
};

/* --------------------------- MEDIA --------------------------- */

export const mediaCardSelect = {
  id: true,
  title: true,
  description: true,
  durationLabel: true,
  thumbnailUrl: true,
  thumbnailAlt: true,
  type: true,
  category: true,
  isTrending: true,
  trendingRank: true,
  isFeatured: true,
  publishedAt: true,
  authorName: true,
  views: true,
  tags: true,
} as const satisfies Prisma.MediaSelect;

export const baseMediaInclude = {
  related: {
    select: {
      sortOrder: true,
      relatedMedia: { select: mediaCardSelect },
    },
    orderBy: { sortOrder: 'asc' as const },
  },
  relatedBy: {
    select: {
      sortOrder: true,
      media: { select: mediaCardSelect },
    },
    orderBy: { sortOrder: 'asc' as const },
  },
} as const satisfies Prisma.MediaInclude;

type MediaCardRow = Prisma.MediaGetPayload<{ select: typeof mediaCardSelect }>;
type MediaDetailRow = Prisma.MediaGetPayload<{ include: typeof baseMediaInclude }>;

export const toMediaCardDto = (m: MediaCardRow) => {
  const thumbnail = m.thumbnailUrl ? { url: m.thumbnailUrl, alt: m.thumbnailAlt ?? '' } : undefined;
  return {
    id: m.id,
    title: m.title,
    description: m.description ?? '',
    duration: m.durationLabel,
    thumbnail,
    thumbnailAlt: m.thumbnailAlt ?? undefined,
    type: m.type,
    category: m.category ?? undefined,
    trending: m.isTrending,
    trendingRank: m.trendingRank ?? undefined,
    featured: m.isFeatured,
    publishedAt: m.publishedAt.toISOString(),
    author: m.authorName ?? undefined,
    views: Number(m.views ?? 0),
    tags: m.tags ?? [],
  };
};

export const toMediaDetailDto = (m: MediaDetailRow) => {
  const statistics = { views: Number((m as any).views ?? 0), likes: Number((m as any).likes ?? 0) };
  const meta = { trending: (m as any).isTrending, trendingRank: (m as any).trendingRank ?? undefined, featured: (m as any).isFeatured };

  const merged = [
    ...((m.related ?? []).map((r) => r.relatedMedia) as MediaCardRow[]),
    ...((m.relatedBy ?? []).map((r) => r.media) as MediaCardRow[]),
  ];
  const seen = new Set<string>();
  const relatedMedia = merged.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true))).map(toMediaCardDto);

  const thumbnail = (m as any).thumbnailUrl
    ? { url: (m as any).thumbnailUrl, alt: (m as any).thumbnailAlt ?? '' }
    : { url: '', alt: '' };

  return {
    id: (m as any).id,
    title: (m as any).title,
    description: (m as any).description ?? '',
    duration: (m as any).durationLabel,
    thumbnail,
    type: (m as any).type,
    category: (m as any).category ?? undefined,
    statistics,
    meta,
    publishedAt: (m as any).publishedAt.toISOString(),
    author: (m as any).authorName ?? '',
    views: statistics.views,
    tags: (m as any).tags ?? [],
    videoUrl: (m as any).videoUrl,
    relatedMedia,
  };
};

export async function getLatestMedias(n: number) {
  const rows = await prisma.media.findMany({ orderBy: { publishedAt: 'desc' }, take: n, select: mediaCardSelect });
  return rows.map(toMediaCardDto);
}

export async function getTrendingMedias(n: number) {
  const rows = await prisma.media.findMany({
    where: { isTrending: true },
    orderBy: [{ trendingRank: 'asc' }, { publishedAt: 'desc' }],
    take: n,
    select: mediaCardSelect,
  });
  return rows.map(toMediaCardDto);
}

export async function getFeaturedMedias(n = 1) {
  const rows = await prisma.media.findMany({ where: { isFeatured: true }, orderBy: { publishedAt: 'desc' }, take: n, select: mediaCardSelect });
  return rows.map(toMediaCardDto);
}

export async function getMedias(n: number) {
  const rows = await prisma.media.findMany({ orderBy: { publishedAt: 'desc' }, take: n, select: mediaCardSelect });
  return rows.map(toMediaCardDto);
}

export async function getMediaById(id: string) {
  const row = await prisma.media.findUnique({ where: { id }, include: baseMediaInclude });
  return row ? toMediaDetailDto(row) : null;
}

/* ------------------------- REPORTS -------------------------- */

/** Only select fields that exist in your Prisma schema */
export const baseReportInclude = {
  category: { select: { id: true, name: true } },
  authors: {
    select: {
      profileId: true,
      order: true,
      profile: { select: { name: true, title: true, organization: true } },
    },
    orderBy: { order: 'asc' as const },
  },
  skills: { include: { skill: { select: { id: true, name: true } } } },
  sections: {
    orderBy: { order: 'asc' as const },
    select: {
      id: true,
      title: true,
      content: true, // HTML in current schema
      visuals: {
        orderBy: { createdAt: 'asc' as const },
        select: { id: true, title: true, type: true, description: true, dataSource: true },
      },
    },
  },
} as const satisfies Prisma.ReportInclude;

type ReportRow = Prisma.ReportGetPayload<{ include: typeof baseReportInclude }>;

/** DB → API: transform to the FE shape */
const toReportDto = (r: ReportRow) => {
  const category = r.category
    ? { id: r.category.id, name: r.category.name }
    : { id: 'uncategorized', name: 'Uncategorized' }; // safe default if needed

  // Prefer skill names as tags; fall back to stored tags[]
  const tagsFromSkills = (r.skills ?? []).map(s => s.skill.name);
  const tags = tagsFromSkills.length ? tagsFromSkills : (r.tags ?? []);

  // Authors array only (no authorIds)
  const authors = (r.authors ?? []).map(a => ({
    id: a.profileId,
    name: a.profile?.name ?? '',
    title: a.profile?.title ?? undefined,
    organization: a.profile?.organization ?? undefined,
  }));

  // Sections with visuals
  const sections = (r.sections ?? []).map(s => ({
    id: s.id,
    title: s.title,
    content: s.content,
    visualizations: (s.visuals ?? []).map(v => ({
      id: v.id,
      title: v.title,
      type: v.type,
      description: v.description ?? undefined,
      dataSource: v.dataSource ?? undefined,
    })),
  }));

  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    category,
    date: r.date.toISOString(),
    formattedDate: r.formattedDate ?? undefined,
    summary: r.summary,
    pageCount: r.pageCount,
    coverImage: r.coverImage ?? undefined,
    downloadUrl: r.downloadUrl ?? undefined,
    authors,
    sections,
    tags,
    keyFindings: r.keyFindings ?? [],
    stats: {
      downloads: r.downloads,
      views: r.views,
      shares: r.shares,
      readingTime: r.readingTime,
      lastUpdated: r.lastUpdated.toISOString(),
    },
  };
};

// --------- Helper functions for reports ---------
export async function getLatestReports(n: number) {
  const rows = await prisma.report.findMany({
    orderBy: { date: 'desc' },
    take: n,
    include: baseReportInclude,
  });
  return rows.map(toReportDto);
}

export async function getMostDownloadedReports(n: number) {
  const rows = await prisma.report.findMany({
    orderBy: [{ downloads: 'desc' }, { date: 'desc' }],
    take: n,
    include: baseReportInclude,
  });
  return rows.map(toReportDto);
}

export async function getFeaturedReports(n: number) {
  const since = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
  const recent = await prisma.report.findMany({
    where: { date: { gte: since } },
    orderBy: [{ views: 'desc' }, { downloads: 'desc' }, { date: 'desc' }],
    take: n,
    include: baseReportInclude,
  });
  const rows = recent.length
    ? recent
    : await prisma.report.findMany({
        orderBy: [{ views: 'desc' }, { downloads: 'desc' }, { date: 'desc' }],
        take: n,
        include: baseReportInclude,
      });
  return rows.map(toReportDto);
}

export async function getReports(n: number) {
  const rows = await prisma.report.findMany({
    orderBy: { date: 'desc' },
    take: n,
    include: baseReportInclude,
  });
  return rows.map(toReportDto);
}

export async function getReportById(id: string) {
  const row = await prisma.report.findUnique({
    where: { id },
    include: baseReportInclude,
  });
  return row ? toReportDto(row) : null;
}

/* --------------------------- EVENTS --------------------------- */

/** Only select fields that exist in your Prisma schema */
export const baseEventInclude = {
  category: { select: { id: true, name: true } },

  skills: {
    include: { skill: { select: { id: true, name: true } } },
  },

  speakers: {
    select: {
      order: true,
      profileId: true,
      profile: { select: { name: true, title: true, organization: true } },
    },
    orderBy: { order: 'asc' as const },
  },

  faqs: {
    select: { id: true, question: true, answer: true },
    orderBy: { createdAt: 'asc' as const },
  },

  // We’ll fetch a few related events for cards; merge both sides to dedupe later
  similarEvents: {
    select: {
      id: true,
      slug: true,
      title: true,
      startsAt: true,
      imageUrl: true,
      status: true,
    },
    orderBy: { startsAt: 'desc' as const },
    take: 6,
  },
  similarTo: {
    select: {
      id: true,
      slug: true,
      title: true,
      startsAt: true,
      imageUrl: true,
      status: true,
    },
    orderBy: { startsAt: 'desc' as const },
    take: 6,
  },
} as const satisfies Prisma.EventInclude;

type EventRow = Prisma.EventGetPayload<{ include: typeof baseEventInclude }>;

/** DB → API DTO: normalized shape that the FE can consume directly */
const toEventDto = (e: EventRow) => {
  // Prefer skills as tags; fall back to stored tags[]
  const tagsFromSkills = (e.skills ?? []).map((es) => es.skill.name);
  const tags = tagsFromSkills.length ? tagsFromSkills : (e.tags ?? []);

  // Speakers, ordered
  const speakers = (e.speakers ?? []).map((s) => ({
    id: s.profileId,
    name: s.profile?.name ?? '',
    title: s.profile?.title ?? undefined,
    organization: s.profile?.organization ?? undefined,
  }));

  // FAQs
  const faqs = (e.faqs ?? []).map((f) => ({
    id: f.id,
    question: f.question,
    answerHtml: f.answer, // store as HTML
  }));

  // Merge both sides of the self-relation & dedupe
  const mergedRel = [...(e.similarEvents ?? []), ...(e.similarTo ?? [])];
  const seen = new Set<string>();
  const similarEvents = mergedRel
    .filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    })
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      startsAt: r.startsAt.toISOString(),
      imageUrl: r.imageUrl ?? '',
      status: r.status,
    }));

  const spotsLeft = Math.max(0, (e.capacity ?? 0) - (e.attendees ?? 0));

  return {
    id: e.id,
    slug: e.slug,
    title: e.title,
    category: e.category ? { id: e.category.id, name: e.category.name } : undefined,

    // schedule & state
    schedule: {
      start: e.startsAt.toISOString(),
      end: e.endsAt ? e.endsAt.toISOString() : undefined,
      timeZone: e.timezone,
    },
    status: e.status as EventStatus,
    format: e.format as EventFormat,

    // location & online info (FE can branch on format)
    location: {
      display: e.location,
      venueName: e.venueName ?? undefined,
      addressLine1: e.addressLine1 ?? undefined,
      addressLine2: e.addressLine2 ?? undefined,
      city: e.city ?? undefined,
      region: e.region ?? undefined,
      country: e.country ?? undefined,
      postalCode: e.postalCode ?? undefined,
      latitude: e.latitude ?? undefined,
      longitude: e.longitude ?? undefined,
      mapUrl: e.mapUrl ?? undefined,
      mapImageUrl: e.mapImageUrl ?? undefined,
      platformName: e.platformName ?? undefined,
      joinUrl: e.joinUrl ?? undefined,
    },

    // content & media
    summary: e.summary,
    descriptionHtml: e.description,
    imageUrl: e.imageUrl,

    // actions
    cta: {
      registerUrl: e.registerUrl ?? undefined,
      registerLabel: e.registerLabel ?? undefined,
    },

    // counts & tags
    counts: {
      attendees: e.attendees,
      capacity: e.capacity,
      spotsLeft,
    },
    tags,
    keyHighlights: e.keyHighlights ?? [],
    communityFocus: e.communityFocus ?? [],
    benefits: e.benefits ?? [],

    // people & faq
    speakers,
    faqs,

    // related
    similarEvents,

    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
};

/** Latest events by start time (most recent first) */
export async function getLatestEvents(n: number) {
  const rows = await prisma.event.findMany({
    orderBy: { startsAt: 'desc' },
    take: n,
    include: baseEventInclude,
  });
  return rows.map(toEventDto);
}

/** Generic list (same as latest for now; easy to add filters later) */
export async function getEvents(n: number) {
  const rows = await prisma.event.findMany({
    orderBy: { startsAt: 'desc' },
    take: n,
    include: baseEventInclude,
  });
  return rows.map(toEventDto);
}

/** Featured: upcoming scheduled events, popularity-biased; fallback to recent */
export async function getFeaturedEvents(n: number) {
  const now = new Date();

  const upcoming = await prisma.event.findMany({
    where: { status: 'scheduled', startsAt: { gte: now } },
    orderBy: [
      { attendees: 'desc' as const }, // popularity signal
      { startsAt: 'asc' as const },   // soonest first
    ],
    take: n,
    include: baseEventInclude,
  });

  const rows =
    upcoming.length > 0
      ? upcoming
      : await prisma.event.findMany({
          where: { status: { in: ['scheduled', 'completed'] } },
          orderBy: [
            { attendees: 'desc' as const },
            { startsAt: 'desc' as const },
          ],
          take: n,
          include: baseEventInclude,
        });

  return rows.map(toEventDto);
}

/** Get single event by ID */
export async function getEventById(id: string) {
  const row = await prisma.event.findUnique({
    where: { id },
    include: baseEventInclude,
  });
  return row ? toEventDto(row) : null;
}

/** Optional helper: fetch by slug (useful for /events/[slug]) */
export async function getEventBySlug(slug: string) {
  const row = await prisma.event.findUnique({
    where: { slug },
    include: baseEventInclude,
  });
  return row ? toEventDto(row) : null;
}










// --------- CRUD operations for News & Events (optional) ---------

// // Event CRUD operations
// export const createEvent = async (eventData: CreateEventInput) => {
//   return prisma.$transaction(async (tx) => {
//     // Create the event
//     const event = await tx.event.create({
//       data: {
//         title: eventData.title,
//         details: eventData.details,
//         eventDate: new Date(eventData.eventDate),
//       },
//     });

//     // Create EventSkill relationships if skillIds provided
//     if (eventData.skillIds && eventData.skillIds.length > 0) {
//       await tx.eventSkill.createMany({
//         data: eventData.skillIds.map(skillId => ({
//           eventId: event.id,
//           skillId,
//         })),
//       });
//     }

//     // Create EventMedia relationships if mediaIds provided
//     if (eventData.mediaIds && eventData.mediaIds.length > 0) {
//       await tx.eventMedia.createMany({
//         data: eventData.mediaIds.map(mediaId => ({
//           eventId: event.id,
//           mediaId,
//         })),
//       });
//     }

//     // Return the created event with relationships
//     return tx.event.findUnique({
//       where: { id: event.id },
//       include: {
//         skills: {
//           select: {
//             skill: {
//               select: {
//                 id: true,
//                 name: true,
//               },
//             },
//           },
//         },
//         media: true,
//       },
//     });
//   });
// };

// export const updateEvent = async (id: string, eventData: UpdateEventInput) => {
//   return prisma.$transaction(async (tx) => {
//     // Check if event exists
//     const existingEvent = await tx.event.findUnique({
//       where: { id },
//     });

//     if (!existingEvent) {
//       throw new Error('Event not found');
//     }

//     // Update the event basic fields
//     const updateData: any = {};
//     if (eventData.title !== undefined) updateData.title = eventData.title;
//     if (eventData.details !== undefined) updateData.details = eventData.details;
//     if (eventData.eventDate !== undefined) updateData.eventDate = new Date(eventData.eventDate);

//     if (Object.keys(updateData).length > 0) {
//       await tx.event.update({
//         where: { id },
//         data: updateData,
//       });
//     }

//     // Update EventSkill relationships if skillIds provided
//     if (eventData.skillIds !== undefined) {
//       // Delete existing relationships
//       await tx.eventSkill.deleteMany({
//         where: { eventId: id },
//       });

//       // Create new relationships
//       if (eventData.skillIds.length > 0) {
//         await tx.eventSkill.createMany({
//           data: eventData.skillIds.map(skillId => ({
//             eventId: id,
//             skillId,
//           })),
//         });
//       }
//     }

//     // Update EventMedia relationships if mediaIds provided
//     if (eventData.mediaIds !== undefined) {
//       // Delete existing relationships
//       await tx.eventMedia.deleteMany({
//         where: { eventId: id },
//       });

//       // Create new relationships
//       if (eventData.mediaIds.length > 0) {
//         await tx.eventMedia.createMany({
//           data: eventData.mediaIds.map(mediaId => ({
//             eventId: id,
//             mediaId,
//           })),
//         });
//       }
//     }

//     // Return the updated event with relationships
//     return tx.event.findUnique({
//       where: { id },
//       include: {
//         skills: {
//           select: {
//             skill: {
//               select: {
//                 id: true,
//                 name: true,
//               },
//             },
//           },
//         },
//         media: true,
//       },
//     });
//   });
// };

// export const deleteEvent = async (id: string) => {
//   return prisma.$transaction(async (tx) => {
//     // Check if event exists
//     const existingEvent = await tx.event.findUnique({
//       where: { id },
//     });

//     if (!existingEvent) {
//       throw new Error('Event not found');
//     }

//     // Delete EventSkill relationships
//     await tx.eventSkill.deleteMany({
//       where: { eventId: id },
//     });

//     // Delete EventMedia relationships
//     await tx.eventMedia.deleteMany({
//       where: { eventId: id },
//     });

//     // Delete the event
//     await tx.event.delete({
//       where: { id },
//     });

//     return { success: true };
//   });
// };
// // News CRUD operations
// export const createNews = async (newsData: CreateNewsInput) => {
//   return prisma.$transaction(async (tx) => {
//     let authorId = newsData.authorId;
    
//     // If authorName is provided instead of authorId, try to find or create a user
//     if (newsData.authorName && !authorId) {
//       // Try to find existing user by name (simple approach)
//       const existingUser = await tx.user.findFirst({
//         where: {
//           OR: [
//             { displayName: newsData.authorName },
//             { 
//               AND: [
//                 { firstName: { contains: newsData.authorName.split(' ')[0] || '', mode: 'insensitive' } },
//                 { lastName: { contains: newsData.authorName.split(' ').slice(1).join(' ') || '', mode: 'insensitive' } }
//               ]
//             }
//           ]
//         }
//       });
      
//       if (existingUser) {
//         authorId = existingUser.id;
//       } else {
//         // Create a simple user record for the author
//         const nameParts = newsData.authorName.split(' ');
//         const firstName = nameParts[0] || 'Unknown';
//         const lastName = nameParts.slice(1).join(' ') || 'Author';
        
//         const newUser = await tx.user.create({
//           data: {
//             email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`, // Placeholder email
//             password: 'placeholder', // Placeholder password
//             firstName,
//             lastName,
//             displayName: newsData.authorName,
//             emailVerified: false
//           }
//         });
//         authorId = newUser.id;
//       }
//     }

//     // Create the news article
//     const news = await tx.news.create({
//       data: {
//         title: newsData.title,
//         summary: newsData.summary,
//         content: newsData.content,
//         readTime: newsData.readTime,
//         sourceUrl: newsData.sourceUrl,
//         authorId: authorId,
//       },
//     });

//     // Create NewsSkill relationships if skillIds provided
//     if (newsData.skillIds && newsData.skillIds.length > 0) {
//       await tx.newsSkill.createMany({
//         data: newsData.skillIds.map(skillId => ({
//           newsId: news.id,
//           skillId,
//         })),
//       });
//     }

//     // Create NewsMedia relationships if mediaIds provided
//     if (newsData.mediaIds && newsData.mediaIds.length > 0) {
//       await tx.newsMedia.createMany({
//         data: newsData.mediaIds.map(mediaId => ({
//           newsId: news.id,
//           mediaId,
//         })),
//       });
//     }

//     // Create KeyFact relationships if keyFacts provided
//     if (newsData.keyFacts && newsData.keyFacts.length > 0) {
//       await tx.keyFact.createMany({
//         data: newsData.keyFacts.map(keyFact => ({
//           newsId: news.id,
//           content: keyFact.content,
//         })),
//       });
//     }

//     // Create FurtherReading relationships if furtherReading provided
//     if (newsData.furtherReading && newsData.furtherReading.length > 0) {
//       await tx.furtherReading.createMany({
//         data: newsData.furtherReading.map(reading => ({
//           newsId: news.id,
//           title: reading.title,
//           url: reading.url,
//         })),
//       });
//     }

//     // Return the created news with relationships
//     return tx.news.findUnique({
//       where: { id: news.id },
//       include: {
//         skills: {
//           select: {
//             skill: {
//               select: {
//                 id: true,
//                 name: true,
//               },
//             },
//           },
//         },
//         media: {
//           include: { media: true },
//         },
//         author: true,
//         keyFacts: true,
//         furtherReading: true,
//       },
//     });
//   });
// };

// export const updateNews = async (id: string, newsData: UpdateNewsInput) => {
//   return prisma.$transaction(async (tx) => {
//     // Check if news exists
//     const existingNews = await tx.news.findUnique({
//       where: { id },
//     });

//     if (!existingNews) {
//       throw new Error('News not found');
//     }

//     // Update the news basic fields
//     const updateData: any = {};
//     if (newsData.title !== undefined) updateData.title = newsData.title;
//     if (newsData.summary !== undefined) updateData.summary = newsData.summary;
//     if (newsData.content !== undefined) updateData.content = newsData.content;
//     if (newsData.readTime !== undefined) updateData.readTime = newsData.readTime;
//     if (newsData.sourceUrl !== undefined) updateData.sourceUrl = newsData.sourceUrl;
//     if (newsData.authorId !== undefined) updateData.authorId = newsData.authorId;

//     if (Object.keys(updateData).length > 0) {
//       await tx.news.update({
//         where: { id },
//         data: updateData,
//       });
//     }

//     // Update NewsSkill relationships if skillIds provided
//     if (newsData.skillIds !== undefined) {
//       // Delete existing relationships
//       await tx.newsSkill.deleteMany({
//         where: { newsId: id },
//       });

//       // Create new relationships
//       if (newsData.skillIds.length > 0) {
//         await tx.newsSkill.createMany({
//           data: newsData.skillIds.map(skillId => ({
//             newsId: id,
//             skillId,
//           })),
//         });
//       }
//     }

//     // Update NewsMedia relationships if mediaIds provided
//     if (newsData.mediaIds !== undefined) {
//       // Delete existing relationships
//       await tx.newsMedia.deleteMany({
//         where: { newsId: id },
//       });

//       // Create new relationships
//       if (newsData.mediaIds.length > 0) {
//         await tx.newsMedia.createMany({
//           data: newsData.mediaIds.map(mediaId => ({
//             newsId: id,
//             mediaId,
//           })),
//         });
//       }
//     }

//     // Update KeyFact relationships if keyFacts provided
//     if (newsData.keyFacts !== undefined) {
//       // Delete existing relationships
//       await tx.keyFact.deleteMany({
//         where: { newsId: id },
//       });

//       // Create new relationships
//       if (newsData.keyFacts.length > 0) {
//         await tx.keyFact.createMany({
//           data: newsData.keyFacts.map(keyFact => ({
//             newsId: id,
//             content: keyFact.content,
//           })),
//         });
//       }
//     }

//     // Update FurtherReading relationships if furtherReading provided
//     if (newsData.furtherReading !== undefined) {
//       // Delete existing relationships
//       await tx.furtherReading.deleteMany({
//         where: { newsId: id },
//       });

//       // Create new relationships
//       if (newsData.furtherReading.length > 0) {
//         await tx.furtherReading.createMany({
//           data: newsData.furtherReading.map(reading => ({
//             newsId: id,
//             title: reading.title,
//             url: reading.url,
//           })),
//         });
//       }
//     }

//     // Return the updated news with relationships
//     return tx.news.findUnique({
//       where: { id },
//       include: {
//         skills: {
//           select: {
//             skill: {
//               select: {
//                 id: true,
//                 name: true,
//               },
//             },
//           },
//         },
//         media: {
//           include: { media: true },
//         },
//         author: true,
//         keyFacts: true,
//         furtherReading: true,
//       },
//     });
//   });
// };

// export const deleteNews = async (id: string) => {
//   return prisma.$transaction(async (tx) => {
//     // Check if news exists
//     const existingNews = await tx.newsArticle.findUnique({
//       where: { id },
//     });

//     if (!existingNews) {
//       throw new Error('News not found');
//     }

//     // Delete NewsSkill relationships
//     await tx.newsArticleSkill.deleteMany({
//       where: { newsArticleId : id },
//     });

//     // Delete the news
//     await tx.newsArticle.delete({
//       where: { id },
//     });

//     return { success: true };
//   });
// };
