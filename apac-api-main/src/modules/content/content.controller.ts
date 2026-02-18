import { Request, RequestHandler, Response } from 'express';
import {
  getLatestCourses,
  getCourseById,
  getLatestNews,
  getNewsById,
  getEditorsPickNews,
  getNews,
  getLatestReports,
  getMostDownloadedReports,
  getFeaturedReports,
  getReports,
  getReportById,
  getLatestEvents,
  getFeaturedEvents,
  getEvents,
  getEventById,
  getEventBySlug,
  // Media
  getLatestMedias,
  getTrendingMedias,
  getFeaturedMedias,
  getMedias,
  getMediaById,
} from './content.service';


// Utility to get optional query param `n`, default to 1
const getLimit = (req: Request) => Number(req.query.n ?? 1);
const clampN = (req: Request, def = 12) => Math.min(Math.max(Number(req.query.n ?? def), 1), 100);

// ------- COURSES --------
export const fetchLatestCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const courses = await getLatestCourses(getLimit(req));
    res.json(courses);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
};

export const fetchCourseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const course = await getCourseById(req.params.id);
    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }
    res.json(course);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch course' });
  }
};

// ------- NEWS --------
export const fetchNews = async (req: Request, res: Response): Promise<void> => {
  try {
    const news = await getNews(getLimit(req));
    res.json(news);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch news' });
  }
};

export const fetchLatestNews = async (req: Request, res: Response): Promise<void> => {
  try {
    const news = await getLatestNews(getLimit(req));
    res.json(news);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch news' });
  }
};

export const fetchTopNews = async (req: Request, res: Response): Promise<void> => {
  try {
    const news = await getLatestNews(getLimit(req));
    res.json(news);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch top news' });
  }
};

export const fetchEditorsPickNews = async (req: Request, res: Response): Promise<void> => {
  try {
    const news = await getEditorsPickNews(getLimit(req));
    res.json(news);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch editor\'s pick news' });
  }
};

export const fetchNewsById = async (req: Request, res: Response): Promise<void> => {
  try {
    const newsItem = await getNewsById(req.params.id);
    if (!newsItem) {
      res.status(404).json({ error: 'News item not found' });
      return;
    }
    res.json(newsItem);
  } catch (_error) {
    res.status(500).json({ error: 'Failed to fetch news item' });
  }
};

// -------- REPORTS ----------
export const fetchLatestReports: RequestHandler = async (req, res) => {
  try {
    const items = await getLatestReports(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchLatestReports error:', e);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

export const fetchMostDownloadedReports: RequestHandler = async (req, res) => {
  try {
    const items = await getMostDownloadedReports(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchMostDownloadedReports error:', e);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

export const fetchFeaturedReports: RequestHandler = async (req, res) => {
  try {
    const items = await getFeaturedReports(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchFeaturedReports error:', e);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

export const fetchReports: RequestHandler = async (req, res) => {
  try {
    const items = await getReports(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchReports error:', e);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

export const fetchReportById: RequestHandler = async (req, res) => {
  try {
    const item = await getReportById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    res.json(item);
  } catch (e) {
    console.error('fetchReportById error:', e);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
};

// ------- EVENTS --------

export const fetchLatestEvents: RequestHandler = async (req, res) => {
  try {
    const items = await getLatestEvents(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchLatestEvents error:', e);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const fetchFeaturedEvents: RequestHandler = async (req, res) => {
  try {
    const items = await getFeaturedEvents(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchFeaturedEvents error:', e);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const fetchEvents: RequestHandler = async (req, res) => {
  try {
    const items = await getEvents(getLimit(req));
    res.json(items);
  } catch (e) {
    console.error('fetchEvents error:', e);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const fetchEventById: RequestHandler = async (req, res) => {
  try {
    const item = await getEventById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    res.json(item);
  } catch (e) {
    console.error('fetchEventById error:', e);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

/** Optional helper if you route by slug (e.g., /content/events/slug/:slug) */
export const fetchEventBySlug: RequestHandler = async (req, res) => {
  try {
    const item = await getEventBySlug(req.params.slug);
    if (!item) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    res.json(item);
  } catch (e) {
    console.error('fetchEventBySlug error:', e);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

// ------- MEDIA --------

export const fetchLatestMedias: RequestHandler = async (req, res) => {
  try {
    const data = await getLatestMedias(clampN(req));
    res.json({ data });
  } catch (e) {
    console.error('fetchLatestMedias error:', e);
    res.status(500).json({ error: 'Failed to fetch media' });
  }
};

export const fetchTrendingMedias: RequestHandler = async (req, res) => {
  try {
    const data = await getTrendingMedias(clampN(req));
    res.json({ data });
  } catch (e) {
    console.error('fetchTrendingMedias error:', e);
    res.status(500).json({ error: 'Failed to fetch trending media' });
  }
};

export const fetchFeaturedMedias: RequestHandler = async (req, res) => {
  try {
    const n = req.query.n ? clampN(req) : 1;
    const data = await getFeaturedMedias(n);
    res.json({ data });
  } catch (e) {
    console.error('fetchFeaturedMedias error:', e);
    res.status(500).json({ error: 'Failed to fetch featured media' });
  }
};

export const fetchMedias: RequestHandler = async (req, res) => {
  try {
    const n = clampN(req);
    const data = await getMedias(n);
    res.json({ data });
  } catch (e) {
    console.error('fetchMedias error:', e);
    res.status(500).json({ error: 'Failed to fetch media' });
  }
};

export const fetchMediaById: RequestHandler = async (req, res) => {
  try {
    const data = await getMediaById(req.params.id);
    if (!data) {
      res.status(404).json({ error: 'Media not found' });
      return;
    }
    res.json({ data });
  } catch (e) {
    console.error('fetchMediaById error:', e);
    res.status(500).json({ error: 'Failed to fetch media' });
  }
};


// import prisma from '../../prisma/client';
// import type { RequestHandler } from 'express';
// import {
//   createNews as createNewsService,
//   updateNews as updateNewsService,
//   deleteNews as deleteNewsService,
//   createEvent as createEventService,
//   updateEvent as updateEventService,
//   deleteEvent as deleteEventService
// } from './content.service';
// import {
//   validateCreateNewsInput,
//   validateUpdateNewsInput,
//   validateCreateEventInput,
//   validateUpdateEventInput
// } from './content.validator';
// export const updateNews: RequestHandler = async (req, res, next): Promise<void> => {
//   try {
//     const validation = validateUpdateNewsInput(req.body);
//     if (validation.error) {
//       res.status(400).json({ error: validation.error, field: validation.field });
//       return;
//     }
//     const updated = await updateNewsService(req.params.id, req.body);
//     res.json(updated);
//   } catch (err) {
//     next(err);
//   }
// };

// export const deleteNews: RequestHandler = async (req, res, next): Promise<void> => {
//   try {
//     await deleteNewsService(req.params.id);
//     res.json({ success: true });
//   } catch (err) {
//     next(err);
//   }
// };

// export const createNews: RequestHandler = async (req, res, next): Promise<void> => {
//   try {
//     const validation = validateCreateNewsInput(req.body);
//     if (validation.error) {
//       res.status(400).json({ error: validation.error, field: validation.field });
//       return;
//     }
//     const newsData = req.body;
//     const news = await createNewsService(newsData);
//     res.status(201).json(news);
//   } catch (err) {
//     next(err);
//   }
// };

// // Add event
// // ------- EVENTS CRUD --------
// export const createEvent: RequestHandler = async (req, res, next) => {
//   try {
//     const validation = validateCreateEventInput(req.body);
//     if (validation.error) {
//       res.status(400).json({ error: validation.error, field: validation.field });
//       return;
//     }
//     const event = await createEventService(req.body);
//     res.status(201).json(event);
//   } catch (err) {
//     next(err);
//   }
// };
// export const updateEvent: RequestHandler = async (req, res, next) => {
//   try {
//     const validation = validateUpdateEventInput(req.body);
//     if (validation.error) {
//       res.status(400).json({ error: validation.error, field: validation.field });
//       return;
//     }
//     const updated = await updateEventService(req.params.id, req.body);
//     res.json(updated);
//   } catch (err) {
//     next(err);
//   }
// };
// export const deleteEvent: RequestHandler = async (req, res, next) => {
//   try {
//     await deleteEventService(req.params.id);
//     res.json({ success: true });
//   } catch (err) {
//     next(err);
//   }
// };

// // Helper endpoints for form dropdowns
// export const fetchAllSkills = async (req: Request, res: Response) => {
//   try {
//     const skills = await prisma.skill.findMany({
//       select: {
//         id: true,
//         name: true
//       },
//       orderBy: { name: 'asc' }
//     });
//     res.json(skills);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to fetch skills' });
//   }
// };
