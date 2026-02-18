import type { Event, News, Course } from '@/lib/types';
import {
  EventSchema as CHEventSchema,
  type Event as CHEvent,
} from '@/lib/schemas/content-hub/Events';
import {
  ReportSchema as CHReportSchema,
  type Report as CHReport,
} from '@/lib/schemas/content-hub/Reports';
import {
  MediaDetailedItem,
  MediaDetailedItemSchema,
  MediaCardItemSchema,
  type MediaCardItem,
} from '@/lib/schemas/content-hub/Medias';
import {
  NewsArticleSchema,
  type NewsArticle,
} from '@/lib/schemas/content-hub/News';
import { API_BASE_URL, apiRequest, hasDataProp } from './client';

/**
 * Content API
 */
export const contentApi = {
  getEventById: async (id: string): Promise<Event> =>
    apiRequest<Event>(`${API_BASE_URL}/api/content/events/${id}`),

  getFeaturedEvents: async (n: number = 1): Promise<CHEvent[]> => {
    const url = `${API_BASE_URL}/api/content/events/getFeaturedEvents?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: CHEvent[] = [];
    for (const item of arr) {
      const parsed = CHEventSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getLatestEvents: async (n: number = 200): Promise<CHEvent[]> => {
    const url = `${API_BASE_URL}/api/content/events/getLatestEvents?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: CHEvent[] = [];
    for (const item of arr) {
      const parsed = CHEventSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getAllEvents: async (n: number = 200): Promise<CHEvent[]> => {
    const url = `${API_BASE_URL}/api/content/events?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: CHEvent[] = [];
    for (const item of arr) {
      const parsed = CHEventSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getContentNewsById: async (id: string): Promise<NewsArticle> => {
    if (!id) throw new Error('News ID is required');
    const url = `${API_BASE_URL}/api/content/news/${encodeURIComponent(id)}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const parsed = NewsArticleSchema.safeParse(body);
    if (!parsed.success) throw new Error('Invalid news payload');
    return parsed.data;
  },

  getTopNews: async (n: number = 3): Promise<NewsArticle[]> => {
    const url = `${API_BASE_URL}/api/content/news/getTopNews?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: NewsArticle[] = [];
    for (const item of arr) {
      const parsed = NewsArticleSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getEditorsPickNews: async (n: number = 20): Promise<NewsArticle[]> => {
    const url = `${API_BASE_URL}/api/content/news/getEditorsPickNews?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: NewsArticle[] = [];
    for (const item of arr) {
      const parsed = NewsArticleSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getLatestNewsCH: async (n: number = 60): Promise<NewsArticle[]> => {
    const url = `${API_BASE_URL}/api/content/news/getLatestNews?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: NewsArticle[] = [];
    for (const item of arr) {
      const parsed = NewsArticleSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getReportById: async (id: string): Promise<CHReport> => {
    if (!id) throw new Error('Report ID is required');
    const url = `${API_BASE_URL}/api/content/reports/${encodeURIComponent(id)}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const parsed = CHReportSchema.safeParse(body);
    if (!parsed.success) throw new Error('Invalid report payload');
    return parsed.data;
  },

  getFeaturedReports: async (n: number = 1): Promise<CHReport[]> => {
    const url = `${API_BASE_URL}/api/content/reports/getFeaturedReports?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: CHReport[] = [];
    for (const item of arr) {
      const parsed = CHReportSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getMostDownloadedReports: async (n: number = 12): Promise<CHReport[]> => {
    const url = `${API_BASE_URL}/api/content/reports/getMostDownloadedReports?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: CHReport[] = [];
    for (const item of arr) {
      const parsed = CHReportSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getAllReports: async (n: number = 120): Promise<CHReport[]> => {
    const url = `${API_BASE_URL}/api/content/reports?n=${n}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const arr = Array.isArray(body) ? body : [];
    const out: CHReport[] = [];
    for (const item of arr) {
      const parsed = CHReportSchema.safeParse(item);
      if (parsed.success) out.push(parsed.data);
    }
    return out;
  },

  getNewsById: async (id: string): Promise<News> =>
    apiRequest<News>(`${API_BASE_URL}/api/content/news/${id}`),

  getLatestNews: async (count: number = 1): Promise<News[]> =>
    apiRequest<News[]>(`${API_BASE_URL}/api/content/news?n=${count}`),

  getCourseById: async (id: string): Promise<Course> =>
    apiRequest<Course>(`${API_BASE_URL}/api/content/courses/${id}`),

  getLatestCourses: async (count: number = 1): Promise<Course[]> =>
    apiRequest<Course[]>(`${API_BASE_URL}/api/content/courses?n=${count}`),

  getContentEventById: async (id: string): Promise<CHEvent> => {
    if (!id) throw new Error('Event ID is required');
    const url = `${API_BASE_URL}/api/content/events/${encodeURIComponent(id)}`;
    const json = await apiRequest<unknown>(url, { cache: 'no-store' });
    const body: unknown = hasDataProp(json) ? json.data : json;
    const parsed = CHEventSchema.safeParse(body);
    if (!parsed.success) throw new Error('Invalid event payload');
    return parsed.data;
  },

  getFeaturedMedia: async (): Promise<MediaCardItem | null> => {
    const urls = [
      `${API_BASE_URL}/api/content/medias/getFeaturedMedias`,
      `${API_BASE_URL}/api/content/media/featured`,
    ];

    for (const url of urls) {
      try {
        const json = await apiRequest<unknown>(url, { cache: 'no-store' });
        const payload = hasDataProp(json) ? json.data : json;
        const first = Array.isArray(payload)
          ? (payload[0] as unknown)
          : payload;
        const parsed = MediaCardItemSchema.safeParse(first);
        if (parsed.success) return parsed.data;
      } catch (error) {
        console.error('[Content API] getFeaturedMedia error:', error);
      }
    }
    return null;
  },

  getTrendingMedias: async (count: number = 12): Promise<MediaCardItem[]> => {
    const urls = [
      `${API_BASE_URL}/api/content/medias/getTrendingMedias?n=${count}`,
      `${API_BASE_URL}/api/content/medias/getTopMedias?n=${count}`,
      `${API_BASE_URL}/api/content/media/trending?n=${count}`,
    ];

    for (const url of urls) {
      try {
        const json = await apiRequest<unknown>(url, { cache: 'no-store' });
        const payload = hasDataProp(json) ? json.data : json;
        const arr = Array.isArray(payload) ? payload : [];
        const parsed: MediaCardItem[] = [];
        for (const item of arr) {
          const res = MediaCardItemSchema.safeParse(item);
          if (res.success) parsed.push(res.data);
        }
        if (parsed.length) return parsed;
      } catch (error) {
        console.error('[Content API] getTrendingMedias error:', error);
      }
    }
    return [];
  },

  getLatestMedias: async (count: number = 64): Promise<MediaCardItem[]> => {
    const urls = [
      `${API_BASE_URL}/api/content/medias/getLatestMedias?n=${count}`,
      `${API_BASE_URL}/api/content/medias?n=${count}`,
      `${API_BASE_URL}/api/content/media?n=${count}`,
    ];

    for (const url of urls) {
      try {
        const json = await apiRequest<unknown>(url, { cache: 'no-store' });
        const payload = hasDataProp(json) ? json.data : json;
        const arr = Array.isArray(payload) ? payload : [];
        const parsed: MediaCardItem[] = [];
        for (const item of arr) {
          const res = MediaCardItemSchema.safeParse(item);
          if (res.success) parsed.push(res.data);
        }
        if (parsed.length) return parsed;
      } catch (error) {
        console.error('[Content API] getLatestMedias error:', error);
      }
    }
    return [];
  },

  getMediaById: async (id: string): Promise<MediaDetailedItem> => {
    if (!id) throw new Error('Media ID is required');

    const urls = [
      `${API_BASE_URL}/api/content/medias/${encodeURIComponent(id)}`,
      `${API_BASE_URL}/api/content/media/${encodeURIComponent(id)}`,
    ];

    let lastError: unknown = null;
    for (const url of urls) {
      try {
        const json = await apiRequest<unknown>(url, { cache: 'no-store' });
        const unwrapped = hasDataProp(json) ? json.data : json;
        const parsed = MediaDetailedItemSchema.safeParse(unwrapped);
        if (!parsed.success) {
          throw new Error('Invalid media payload');
        }
        return parsed.data;
      } catch (error) {
        lastError = error;
        continue;
      }
    }

    if (lastError instanceof Error) throw lastError;
    throw new Error('Unable to fetch media');
  },
};
