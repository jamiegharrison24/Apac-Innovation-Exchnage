import request from 'supertest';
import app from '../src/app';

// Mock the content service so controller logic is exercised without DB
jest.mock('../src/modules/content/content.service', () => ({
  // Courses
  getLatestCourses: jest.fn(),
  getCourseById: jest.fn(),

  // News
  getNews: jest.fn(),
  getLatestNews: jest.fn(),
  getTopNews: jest.fn(),
  getEditorsPickNews: jest.fn(),
  getNewsById: jest.fn(),

  // Reports
  getLatestReports: jest.fn(),
  getMostDownloadedReports: jest.fn(),
  getFeaturedReports: jest.fn(),
  getReports: jest.fn(),
  getReportById: jest.fn(),

  // Events
  getLatestEvents: jest.fn(),
  getFeaturedEvents: jest.fn(),
  getEvents: jest.fn(),
  getEventById: jest.fn(),
  getEventBySlug: jest.fn(),

  // Media
  getLatestMedias: jest.fn(),
  getTrendingMedias: jest.fn(),
  getFeaturedMedias: jest.fn(),
  getMedias: jest.fn(),
  getMediaById: jest.fn(),
}));

// Re-import the mocked module with proper types
import * as service from '../src/modules/content/content.service';

describe('Content Controller (routes)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('Courses', () => {
    it('GET /api/content/courses returns latest courses', async () => {
      (service.getLatestCourses as jest.Mock).mockResolvedValueOnce([{ id: 'c1', title: 'Course 1' }]);
      const res = await request(app).get('/api/content/courses?n=2');
      expect(res.status).toBe(200);
      expect(service.getLatestCourses).toHaveBeenCalledWith(2);
      expect(res.body).toEqual([{ id: 'c1', title: 'Course 1' }]);
    });

    it('GET /api/content/courses/:id returns course', async () => {
      (service.getCourseById as jest.Mock).mockResolvedValueOnce({ id: 'c1', title: 'Course 1' });
      const res = await request(app).get('/api/content/courses/c1');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: 'c1', title: 'Course 1' });
    });

    it('GET /api/content/courses/:id returns 404 when missing', async () => {
      (service.getCourseById as jest.Mock).mockResolvedValueOnce(null);
      const res = await request(app).get('/api/content/courses/does-not-exist');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Course not found' });
    });

    it('GET /api/content/courses handles service error (500)', async () => {
      (service.getLatestCourses as jest.Mock).mockRejectedValueOnce(new Error('boom'));
      const res = await request(app).get('/api/content/courses');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Failed to fetch courses' });
    });
  });

  describe('News', () => {
    it('GET /api/content/news returns news list', async () => {
      (service.getNews as jest.Mock).mockResolvedValueOnce([{ id: 'n1', title: 'News' }]);
      const res = await request(app).get('/api/content/news?n=3');
      expect(res.status).toBe(200);
      expect(service.getNews).toHaveBeenCalledWith(3);
      expect(res.body[0].id).toBe('n1');
    });

    it('GET /api/content/news returns 500 on error', async () => {
      (service.getNews as jest.Mock).mockRejectedValueOnce(new Error('x'));
      const res = await request(app).get('/api/content/news');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Failed to fetch news' });
    });

    it('GET /api/content/news/getLatestNews returns latest news', async () => {
      (service.getLatestNews as jest.Mock).mockResolvedValueOnce([{ id: 'n2' }]);
      const res = await request(app).get('/api/content/news/getLatestNews?n=1');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([{ id: 'n2' }]);
    });

    it('GET /api/content/news/getLatestNews returns 500 on error', async () => {
      (service.getLatestNews as jest.Mock).mockRejectedValueOnce(new Error('x'));
      const res = await request(app).get('/api/content/news/getLatestNews');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Failed to fetch news' });
    });

    it("GET /api/content/news/getTopNews returns top news", async () => {
      (service.getLatestNews as jest.Mock).mockResolvedValueOnce([{ id: 'top1' }]);
      const res = await request(app).get('/api/content/news/getTopNews?n=5');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([{ id: 'top1' }]);
    });

    it("GET /api/content/news/getEditorsPickNews returns editor's pick", async () => {
      (service.getEditorsPickNews as jest.Mock).mockResolvedValueOnce([{ id: 'e1' }]);
      const res = await request(app).get('/api/content/news/getEditorsPickNews?n=2');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([{ id: 'e1' }]);
    });

    it('GET /api/content/news/:id returns 404 when not found', async () => {
      (service.getNewsById as jest.Mock).mockResolvedValueOnce(null);
      const res = await request(app).get('/api/content/news/missing');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'News item not found' });
    });

    it('GET /api/content/news/getTopNews returns 500 on error', async () => {
      (service.getLatestNews as jest.Mock).mockRejectedValueOnce(new Error('x'));
      const res = await request(app).get('/api/content/news/getTopNews');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Failed to fetch top news' });
    });

    it("GET /api/content/news/getEditorsPickNews returns 500 on error", async () => {
      (service.getEditorsPickNews as jest.Mock).mockRejectedValueOnce(new Error('x'));
      const res = await request(app).get('/api/content/news/getEditorsPickNews');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: "Failed to fetch editor's pick news" });
    });

    it('GET /api/content/news/:id returns 500 on service error', async () => {
      (service.getNewsById as jest.Mock).mockRejectedValueOnce(new Error('boom'));
      const res = await request(app).get('/api/content/news/any');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Failed to fetch news item' });
    });

    it('GET /api/content/news/:id returns item when found', async () => {
      (service.getNewsById as jest.Mock).mockResolvedValueOnce({ id: 'n1' });
      const res = await request(app).get('/api/content/news/n1');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: 'n1' });
    });
  });

  describe('Reports', () => {
    it('GET /api/content/reports returns list', async () => {
      (service.getReports as jest.Mock).mockResolvedValueOnce([{ id: 'r1', title: 'Report' }]);
      const res = await request(app).get('/api/content/reports?n=4');
      expect(res.status).toBe(200);
      expect(service.getReports).toHaveBeenCalledWith(4);
      expect(res.body).toEqual([{ id: 'r1', title: 'Report' }]);
    });

    it('latest/most-downloaded/featured endpoints return JSON', async () => {
      (service.getLatestReports as jest.Mock).mockResolvedValueOnce([{ id: 'lr' }]);
      (service.getMostDownloadedReports as jest.Mock).mockResolvedValueOnce([{ id: 'md' }]);
      (service.getFeaturedReports as jest.Mock).mockResolvedValueOnce([{ id: 'fr' }]);

      expect((await request(app).get('/api/content/reports/getLatestReports?n=1')).body).toEqual([{ id: 'lr' }]);
      expect((await request(app).get('/api/content/reports/getMostDownloadedReports?n=1')).body).toEqual([{ id: 'md' }]);
      expect((await request(app).get('/api/content/reports/getFeaturedReports?n=1')).body).toEqual([{ id: 'fr' }]);
    });

    it('GET /api/content/reports/:id returns 404 when missing', async () => {
      (service.getReportById as jest.Mock).mockResolvedValueOnce(null);
      const res = await request(app).get('/api/content/reports/none');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Report not found' });
    });

    it('reports endpoints return 500 on errors', async () => {
      (service.getLatestReports as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getMostDownloadedReports as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getFeaturedReports as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getReports as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getReportById as jest.Mock).mockRejectedValueOnce(new Error('x'));

      expect((await request(app).get('/api/content/reports/getLatestReports')).status).toBe(500);
      expect((await request(app).get('/api/content/reports/getMostDownloadedReports')).status).toBe(500);
      expect((await request(app).get('/api/content/reports/getFeaturedReports')).status).toBe(500);
      expect((await request(app).get('/api/content/reports')).status).toBe(500);
      expect((await request(app).get('/api/content/reports/id')).status).toBe(500);
    });

    it('GET /api/content/reports/:id returns item when found', async () => {
      (service.getReportById as jest.Mock).mockResolvedValueOnce({ id: 'r1' });
      const res = await request(app).get('/api/content/reports/r1');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: 'r1' });
    });
  });

  describe('Events', () => {
    it('GET /api/content/events returns list', async () => {
      (service.getEvents as jest.Mock).mockResolvedValueOnce([{ id: 'e1', title: 'Event' }]);
      const res = await request(app).get('/api/content/events?n=3');
      expect(res.status).toBe(200);
      expect(service.getEvents).toHaveBeenCalledWith(3);
      expect(res.body).toEqual([{ id: 'e1', title: 'Event' }]);
    });

    it('GET /api/content/events/getLatestEvents and featured return JSON', async () => {
      (service.getLatestEvents as jest.Mock).mockResolvedValueOnce([{ id: 'le' }]);
      (service.getFeaturedEvents as jest.Mock).mockResolvedValueOnce([{ id: 'fe' }]);
      expect((await request(app).get('/api/content/events/getLatestEvents?n=1')).body).toEqual([{ id: 'le' }]);
      expect((await request(app).get('/api/content/events/getFeaturedEvents?n=1')).body).toEqual([{ id: 'fe' }]);
    });

    it('GET /api/content/events/:id returns 404 when missing', async () => {
      (service.getEventById as jest.Mock).mockResolvedValueOnce(null);
      const res = await request(app).get('/api/content/events/missing');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Event not found' });
    });

    it('GET /api/content/events/slug/:slug returns object', async () => {
      (service.getEventBySlug as jest.Mock).mockResolvedValueOnce({ id: 'e2', slug: 'hello' });
      const res = await request(app).get('/api/content/events/slug/hello');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: 'e2', slug: 'hello' });
    });

    it('event endpoints return 500 on errors', async () => {
      (service.getLatestEvents as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getFeaturedEvents as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getEvents as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getEventById as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getEventBySlug as jest.Mock).mockRejectedValueOnce(new Error('x'));

      expect((await request(app).get('/api/content/events/getLatestEvents')).status).toBe(500);
      expect((await request(app).get('/api/content/events/getFeaturedEvents')).status).toBe(500);
      expect((await request(app).get('/api/content/events')).status).toBe(500);
      expect((await request(app).get('/api/content/events/id')).status).toBe(500);
      expect((await request(app).get('/api/content/events/slug/s1')).status).toBe(500);
    });

    it('GET /api/content/events/:id returns item when found', async () => {
      (service.getEventById as jest.Mock).mockResolvedValueOnce({ id: 'e1' });
      const res = await request(app).get('/api/content/events/e1');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: 'e1' });
    });

    it('GET /api/content/events/slug/:slug returns 404 when missing', async () => {
      (service.getEventBySlug as jest.Mock).mockResolvedValueOnce(null);
      const res = await request(app).get('/api/content/events/slug/missing');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Event not found' });
    });
  });

  describe('Media', () => {
    it('GET /api/content/medias family returns { data }', async () => {
      (service.getLatestMedias as jest.Mock).mockResolvedValueOnce([{ id: 'm1' }]);
      (service.getTrendingMedias as jest.Mock).mockResolvedValueOnce([{ id: 'm2' }]);
      (service.getFeaturedMedias as jest.Mock).mockResolvedValueOnce([{ id: 'm3' }]);
      (service.getMedias as jest.Mock).mockResolvedValueOnce([{ id: 'm4' }]);

      expect((await request(app).get('/api/content/medias/getLatestMedias?n=1')).body).toEqual({ data: [{ id: 'm1' }] });
      expect((await request(app).get('/api/content/medias/getTrendingMedias?n=1')).body).toEqual({ data: [{ id: 'm2' }] });
      expect((await request(app).get('/api/content/medias/getFeaturedMedias?n=1')).body).toEqual({ data: [{ id: 'm3' }] });
      expect((await request(app).get('/api/content/medias?n=1')).body).toEqual({ data: [{ id: 'm4' }] });
    });

    it('GET /api/content/medias/:id returns 404 when not found', async () => {
      (service.getMediaById as jest.Mock).mockResolvedValueOnce(null);
      const res = await request(app).get('/api/content/medias/none');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Media not found' });
    });

    it('media endpoints return 500 on errors', async () => {
      (service.getLatestMedias as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getTrendingMedias as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getFeaturedMedias as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getMedias as jest.Mock).mockRejectedValueOnce(new Error('x'));
      (service.getMediaById as jest.Mock).mockRejectedValueOnce(new Error('x'));

      expect((await request(app).get('/api/content/medias/getLatestMedias')).status).toBe(500);
      expect((await request(app).get('/api/content/medias/getTrendingMedias')).status).toBe(500);
      expect((await request(app).get('/api/content/medias/getFeaturedMedias')).status).toBe(500);
      expect((await request(app).get('/api/content/medias')).status).toBe(500);
      expect((await request(app).get('/api/content/medias/id')).status).toBe(500);
    });
  });

  describe('Courses extra error branch', () => {
    it('GET /api/content/courses/:id handles service error', async () => {
      (service.getCourseById as jest.Mock).mockRejectedValueOnce(new Error('x'));
      const res = await request(app).get('/api/content/courses/id');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Failed to fetch course' });
    });
  });
});
