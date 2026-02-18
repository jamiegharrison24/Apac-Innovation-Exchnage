// Consolidated tests for src/modules/content/content.service.ts

// Mock Prisma client for DB-backed service functions
jest.mock('../src/prisma/client', () => {
  const newsArticle = { findMany: jest.fn(), findUnique: jest.fn() };
  const report = { findMany: jest.fn(), findUnique: jest.fn() };
  const event = { findMany: jest.fn(), findUnique: jest.fn() };
  const media = { findMany: jest.fn(), findUnique: jest.fn() };
  const course = { findMany: jest.fn(), findUnique: jest.fn() };
  return { __esModule: true, default: { newsArticle, report, event, media, course } };
});

import prisma from '../src/prisma/client';
import {
  // courses
  getLatestCourses, getCourseById,
  // news
  getNews, getLatestNews, getTopNews, getEditorsPickNews, getNewsById, getNewsFeed,
  // media
  toMediaCardDto, toMediaDetailDto,
  getLatestMedias, getTrendingMedias, getFeaturedMedias, getMedias, getMediaById,
  // reports
  getReports, getLatestReports, getMostDownloadedReports, getFeaturedReports, getReportById,
  // events
  getLatestEvents, getEvents, getFeaturedEvents, getEventById, getEventBySlug,
} from '../src/modules/content/content.service';

describe('content.service - courses', () => {
  beforeEach(() => jest.resetAllMocks());

  it('getLatestCourses returns rows', async () => {
    (prisma.course.findMany as jest.Mock).mockResolvedValueOnce([{ id: 'c1', createdAt: new Date(), skills: [] }]);
    const res = await getLatestCourses(1);
    expect(res.length).toBe(1);
  });

  it('getCourseById returns row', async () => {
    (prisma.course.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'c2', skills: [] });
    const res = await getCourseById('c2');
    expect(res).toEqual({ id: 'c2', skills: [] });
  });
});

describe('content.service - news', () => {
  beforeEach(() => jest.resetAllMocks());

  it('maps NewsArticle rows to article DTOs (dedup related, author present)', async () => {
    const now = new Date('2024-05-05T10:00:00.000Z');
    (prisma.newsArticle.findMany as jest.Mock).mockResolvedValueOnce([
      {
        id: 'n1', title: 'Hello', summary: null,
        content: '<p>Some very long content '.repeat(20) + '</p>', readTime: null,
        date: now, createdAt: now,
        heroImageUrl: 'http://img', heroImageAlt: 'alt',
        skills: [ { skill: { id: 's1', name: 'Tag1' } } ],
        author: { name: 'Alice', title: 'Editor', avatar: null, organization: 'Org' },
        relatedArticles: [ { id: 'nx', title: 'R', date: now, summary: 'S', heroImageUrl: null, tags: [] } ],
        relatedBy: [ { id: 'nx', title: 'R', date: now, summary: 'S', heroImageUrl: null, tags: [] } ],
      },
    ]);
    const res = await getNews(1);
    expect(res).toHaveLength(1);
    expect(res[0].author).toEqual(expect.objectContaining({ name: 'Alice' }));
    expect(res[0].related).toHaveLength(1);
  });

  it('uses provided summary and handles no related/author', async () => {
    const now = new Date('2024-05-05T10:00:00.000Z');
    (prisma.newsArticle.findMany as jest.Mock).mockResolvedValueOnce([
      {
        id: 'n3', title: 'Hello2', summary: 'Short summary',
        content: '<p>Short</p>', readTime: '2 min read',
        date: now, createdAt: now,
        heroImageUrl: null, heroImageAlt: null, skills: [], author: null,
        relatedArticles: [], relatedBy: [],
      },
    ]);
    const res = await getNews(1);
    expect(res[0].summary).toBe('Short summary');
    expect(res[0].author).toBeUndefined();
    expect(res[0].related).toEqual([]);
  });

  it('decodes numeric HTML entities and handles latest/top/editors channels', async () => {
    const now = new Date('2024-05-05T10:00:00.000Z');
    (prisma.newsArticle.findMany as jest.Mock).mockResolvedValue([
      { id: 'n4', title: 'Decode', summary: null, content: '<p>A &amp; B &#169;</p>', readTime: null, date: now, createdAt: now, heroImageUrl: null, heroImageAlt: null, skills: [], author: null, relatedArticles: [], relatedBy: [] },
    ]);
    const latest = await getNewsFeed({ channel: 'latest', limit: 1 });
    expect(latest[0].summary.includes('©')).toBe(true);
    const top = await getNewsFeed({ channel: 'top', limit: 1 });
    expect(top.length).toBe(1);
    const editors = await getEditorsPickNews(1);
    expect(editors.length).toBe(1);
  });

  it('getNewsById returns null when missing', async () => {
    (prisma.newsArticle.findUnique as jest.Mock).mockResolvedValueOnce(null);
    const res = await getNewsById('missing');
    expect(res).toBeNull();
  });
});

describe('content.service - media', () => {
  beforeEach(() => jest.resetAllMocks());

  it('toMediaCardDto maps fields', () => {
    const dto = toMediaCardDto({
      id: 'mid', title: 'Media Title', description: 'Desc', durationLabel: '5m',
      thumbnailUrl: 'http://img', thumbnailAlt: 'alt', type: 'video', category: 'training', isTrending: true,
      trendingRank: 1, isFeatured: false, publishedAt: new Date('2024-01-02T03:04:05.000Z'), authorName: 'Author', views: BigInt(123), tags: ['a','b']
    } as any);
    expect(dto.id).toBe('mid');
    expect(dto.publishedAt).toBe('2024-01-02T03:04:05.000Z');
    expect(dto.views).toBe(123);
  });

  it('toMediaDetailDto merges related & handles thumbnail missing', () => {
    const relatedRow = { id: 'r1', title: 'Rel', description: '', durationLabel: '1m', type: 'video', category: null, isTrending: false, trendingRank: null, isFeatured: false, publishedAt: new Date('2024-01-03T00:00:00.000Z'), authorName: null, views: BigInt(0), tags: [], thumbnailUrl: null, thumbnailAlt: null } as any;
    const dto = toMediaDetailDto({
      id: 'mid2', title: 'No Thumb', description: '', durationLabel: '3m', type: 'video', category: null, isTrending: false, trendingRank: null, isFeatured: false,
      publishedAt: new Date('2024-01-02T03:04:05.000Z'), authorName: null, views: BigInt(0), likes: BigInt(0), tags: [], videoUrl: 'http://v',
      related: [{ sortOrder: 1, relatedMedia: relatedRow }],
      relatedBy: [{ sortOrder: 2, media: relatedRow }],
    } as any);
    expect(dto.thumbnail).toEqual({ url: '', alt: '' });
    expect(dto.relatedMedia.length).toBe(1);
  });

  it('lists latest/trending/featured/all and getMediaById', async () => {
    const card = (id: string, extra: any = {}) => ({ id, title: 'T', description: '', durationSeconds: 60, durationLabel: '1m', thumbnailUrl: null, thumbnailAlt: null, type: 'video', category: null, isTrending: false, trendingRank: null, isFeatured: false, publishedAt: new Date('2024-01-02T00:00:00.000Z'), authorName: null, videoUrl: 'http://v', views: BigInt(0), likes: BigInt(0), tags: [], ...extra });
    (prisma.media.findMany as jest.Mock)
      .mockResolvedValueOnce([card('m1')])
      .mockResolvedValueOnce([card('m2', { isTrending: true, trendingRank: 1 })])
      .mockResolvedValueOnce([card('m3', { isFeatured: true })])
      .mockResolvedValueOnce([card('m4')]);

    expect((await getLatestMedias(1)).map(m => m.id)).toEqual(['m1']);
    expect((await getTrendingMedias(1)).map(m => m.id)).toEqual(['m2']);
    expect((await getFeaturedMedias(1)).map(m => m.id)).toEqual(['m3']);
    expect((await getMedias(1)).map(m => m.id)).toEqual(['m4']);

    (prisma.media.findUnique as jest.Mock)
      .mockResolvedValueOnce(card('mx'))
      .mockResolvedValueOnce(null);
    expect((await getMediaById('mx'))?.id).toBe('mx');
    expect(await getMediaById('missing')).toBeNull();
  });
});

describe('content.service - reports', () => {
  beforeEach(() => jest.resetAllMocks());

  const rowBase = () => ({
    id: 'r1', title: 'R', slug: 'r', date: new Date(), formattedDate: null, summary: 's', pageCount: 1,
    coverImage: null, downloadUrl: null, category: null, tags: [], downloads: 0, views: 0, shares: 0,
    readingTime: '1m', lastUpdated: new Date(), authors: [], skills: [], sections: [], createdAt: new Date(), updatedAt: new Date(), relatedReports: [], relatedBy: [], keyFindings: [],
  });

  it('getReports/getLatestReports/getMostDownloadedReports/getFeaturedReports', async () => {
    (prisma.report.findMany as jest.Mock)
      .mockResolvedValueOnce([rowBase()])
      .mockResolvedValueOnce([rowBase()])
      .mockResolvedValueOnce([rowBase()])
      .mockResolvedValueOnce([rowBase()]);
    expect((await getReports(1)).length).toBe(1);
    expect((await getLatestReports(1)).length).toBe(1);
    expect((await getMostDownloadedReports(1)).length).toBe(1);
    expect((await getFeaturedReports(1)).length).toBe(1);
  });

  it('getReportById returns dto or null', async () => {
    (prisma.report.findUnique as jest.Mock)
      .mockResolvedValueOnce({ ...rowBase(), category: { id: 'c1', name: 'Cat' }, skills: [ { skill: { id: 's1', name: 'AI' } } ] })
      .mockResolvedValueOnce(null);
    const first = await getReportById('r');
    expect(first).not.toBeNull();
    expect((first as any).title).toBe('R');
    expect(await getReportById('missing')).toBeNull();
  });
});

describe('content.service - events', () => {
  beforeEach(() => jest.resetAllMocks());

  it('getEventById maps schedule, counts, tags-from-skills', async () => {
    const now = new Date('2024-07-01T12:00:00.000Z');
    (prisma.event.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'e1', slug: 'slug', title: 'Event',
      category: { id: 'ec', name: 'Cat' },
      startsAt: now, endsAt: null, timezone: 'UTC', status: 'scheduled', format: 'online',
      location: 'Online', venueName: null, addressLine1: null, addressLine2: null, city: null, region: null, country: null, postalCode: null,
      latitude: null, longitude: null, mapUrl: null, mapImageUrl: null, platformName: 'Zoom', joinUrl: 'http://join',
      summary: 'Sum', description: '<p>HTML</p>', imageUrl: 'http://img',
      registerUrl: 'http://reg', registerLabel: 'Register',
      attendees: 5, capacity: 10, tags: [], keyHighlights: [], communityFocus: [], benefits: [],
      speakers: [ { profileId: 'p1', profile: { name: 'Carol', title: 'PM', organization: 'Org' } } ],
      faqs: [ { id: 'f1', question: 'Q', answer: '<p>A</p>' } ],
      skills: [ { skill: { name: 'Cloud' } } ],
      similarEvents: [ { id: 'x', slug: 'x', title: 'X', startsAt: now, imageUrl: null, status: 'scheduled' } ],
      similarTo: [ { id: 'x', slug: 'x', title: 'X', startsAt: now, imageUrl: null, status: 'scheduled' } ],
      createdAt: now, updatedAt: now,
    });
    const dto = await getEventById('e1');
    expect(dto!.counts.spotsLeft).toBe(5);
    expect(dto!.tags).toEqual(['Cloud']);
  });

  it('event tags fall back to Event.tags and endsAt present', async () => {
    const now = new Date('2024-07-01T12:00:00.000Z');
    (prisma.event.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'e3', slug: 'slug3', title: 'Event',
      category: null,
      startsAt: now, endsAt: now, timezone: 'UTC', status: 'completed', format: 'in_person',
      location: 'Venue', venueName: null, addressLine1: null, addressLine2: null, city: null, region: null, country: null, postalCode: null,
      latitude: null, longitude: null, mapUrl: null, mapImageUrl: null, platformName: null, joinUrl: null,
      summary: 'Sum', description: '<p>HTML</p>', imageUrl: 'http://img',
      registerUrl: null, registerLabel: null,
      attendees: 0, capacity: 0, tags: ['t1', 't2'], keyHighlights: [], communityFocus: [], benefits: [],
      speakers: [], faqs: [], skills: [], similarEvents: [], similarTo: [], createdAt: now, updatedAt: now,
    });
    const dto = await getEventById('e3');
    expect(dto!.tags).toEqual(['t1', 't2']);
    expect(dto!.schedule.end).toBe('2024-07-01T12:00:00.000Z');
  });

  it('featured events: upcoming path then fallback path', async () => {
    const now = new Date();
    (prisma.event.findMany as jest.Mock)
      .mockResolvedValueOnce([{ id: 'e1', slug: 's', title: 'U', category: null, startsAt: now, endsAt: null, timezone: 'UTC', status: 'scheduled', format: 'online', location: 'Online', summary: '', description: '', imageUrl: '', attendees: 1, capacity: 10, tags: [], keyHighlights: [], communityFocus: [], benefits: [], speakers: [], faqs: [], skills: [], similarEvents: [], similarTo: [], createdAt: now, updatedAt: now }])
      .mockResolvedValueOnce([{ id: 'e2', slug: 's2', title: 'F', category: null, startsAt: now, endsAt: null, timezone: 'UTC', status: 'completed', format: 'in_person', location: 'Venue', summary: '', description: '', imageUrl: '', attendees: 5, capacity: 5, tags: [], keyHighlights: [], communityFocus: [], benefits: [], speakers: [], faqs: [], skills: [], similarEvents: [], similarTo: [], createdAt: now, updatedAt: now }]);
    expect((await getFeaturedEvents(1)).length).toBe(1);
    expect((await getFeaturedEvents(1)).length).toBe(1);
  });

  it('event list helpers return arrays', async () => {
    const now = new Date();
    (prisma.event.findMany as jest.Mock)
      .mockResolvedValueOnce([{ id: 'e10', slug: 's', title: 'A', category: null, startsAt: now, endsAt: null, timezone: 'UTC', status: 'scheduled', format: 'online', location: 'x', summary: '', description: '', imageUrl: '', attendees: 0, capacity: 0, tags: [], keyHighlights: [], communityFocus: [], benefits: [], speakers: [], faqs: [], skills: [], similarEvents: [], similarTo: [], createdAt: now, updatedAt: now }])
      .mockResolvedValueOnce([{ id: 'e11', slug: 's', title: 'B', category: null, startsAt: now, endsAt: null, timezone: 'UTC', status: 'scheduled', format: 'online', location: 'x', summary: '', description: '', imageUrl: '', attendees: 0, capacity: 0, tags: [], keyHighlights: [], communityFocus: [], benefits: [], speakers: [], faqs: [], skills: [], similarEvents: [], similarTo: [], createdAt: now, updatedAt: now }]);
    expect((await getLatestEvents(1)).length).toBe(1);
    expect((await getEvents(1)).length).toBe(1);
  });

  it('getEventBySlug returns null when missing', async () => {
    (prisma.event.findUnique as jest.Mock).mockResolvedValueOnce(null);
    expect(await getEventBySlug('missing')).toBeNull();
  });
});
