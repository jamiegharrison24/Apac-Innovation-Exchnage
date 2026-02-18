import express from 'express';
import {
  fetchLatestEvents,
  fetchEventById,
  fetchLatestCourses,
  fetchCourseById,
  fetchLatestNews,
  fetchNewsById,
  fetchEditorsPickNews,
  fetchTopNews,
  fetchNews,
  fetchLatestReports,
  fetchMostDownloadedReports,
  fetchFeaturedReports,
  fetchReports,
  fetchReportById,
  fetchFeaturedEvents,
  fetchEvents,
  fetchEventBySlug,
  // Media
  fetchLatestMedias,
  fetchTrendingMedias,
  fetchFeaturedMedias,
  fetchMedias,
  fetchMediaById,
  // createNews,
  // updateNews,
  // deleteNews,
  // createEvent,
  // updateEvent,
  // deleteEvent,
  // fetchAllSkills
} from './content.controller';

const router = express.Router();

// ------- COURSES --------
router.get('/courses', fetchLatestCourses);
router.get('/courses/:id', fetchCourseById);

// ------- NEWS --------
router.get('/news', fetchNews);
router.get('/news/getLatestNews', fetchLatestNews);
router.get('/news/getTopNews', fetchTopNews);
router.get('/news/getEditorsPickNews', fetchEditorsPickNews);
router.get('/news/:id', fetchNewsById);

// ------- REPORTS --------
router.get('/reports/getLatestReports', fetchLatestReports);
router.get('/reports/getMostDownloadedReports', fetchMostDownloadedReports);
router.get('/reports/getFeaturedReports', fetchFeaturedReports);
router.get('/reports', fetchReports);
router.get('/reports/:id', fetchReportById);

// ------- EVENTS --------
router.get('/events/getLatestEvents', fetchLatestEvents);
router.get('/events/getFeaturedEvents', fetchFeaturedEvents);
router.get('/events/slug/:slug', fetchEventBySlug);
router.get('/events', fetchEvents);
router.get('/events/:id', fetchEventById);

// ------- MEDIA --------
router.get('/medias/getLatestMedias', fetchLatestMedias);
router.get('/medias/getTrendingMedias', fetchTrendingMedias);
router.get('/medias/getFeaturedMedias', fetchFeaturedMedias);
router.get('/medias', fetchMedias);
router.get('/medias/:id', fetchMediaById);














// router.post('/news', createNews);
// router.put('/news/:id', updateNews);
// router.delete('/news/:id', deleteNews);
// router.post('/events', createEvent);
// router.put('/events/:id', updateEvent);
// router.delete('/events/:id', deleteEvent);

// Helper endpoints for form dropdowns
// router.get('/skills', fetchAllSkills);

export default router;
