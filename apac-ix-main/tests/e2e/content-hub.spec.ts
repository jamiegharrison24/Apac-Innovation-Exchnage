/**
 * @file E2E test for the Content Hub.
 *
 * This test simulates a full user journey:
 * 1. Bypasses login by setting an auth cookie.
 * 2. Mocks all client-side API requests for all content types.
 * 3. Verifies the Home page and clicks through to detail pages.
 * 4. Navigates to the News, Reports, Events, and Media tabs and verifies content.
 */

import { test, expect } from '@playwright/test';
import type { NewsArticle, AuthorSchema } from '@/lib/schemas/content-hub/News';
import type { Report } from '@/lib/schemas/content-hub/Reports';
import type { Event } from '@/lib/schemas/content-hub/Events';
import type { MediaDetailedItem } from '@/lib/schemas/content-hub/Medias';
import { z } from 'zod';

// --- MOCK DATA ---
// Mock objects for each content type, returned by API interceptors.

const MOCK_AUTHOR: z.infer<typeof AuthorSchema> = {
  name: 'Test Author',
  title: 'E2E Tester',
  organization: 'Playwright',
};

const MOCK_NEWS_1: NewsArticle = {
  id: 'news-1',
  date: '2025-10-31',
  title: 'Test News: Australia-China Launch Joint AI Safety Lab',
  summary: 'A comprehensive summary of the joint AI safety lab initiative.',
  readTime: '5 min read',
  tags: ['AI', 'Quantum'],
  heroImage: {
    url: '/static/mock-images/news-hero.jpg',
    alt: 'AI Safety Lab',
  },
  content: '<p>This is the full article content.</p>',
  author: MOCK_AUTHOR,
  related: [],
  category: 'AI',
};

const MOCK_REPORT_1: Report = {
  id: 'report-1',
  title: 'Test Report: MedTech Interop Observations',
  slug: 'test-report-medtech-interop',
  category: { id: 'cat-1', name: 'Policy' },
  date: '2025-09-15',
  summary:
    'A consolidated analysis with emphasis on safety and reproducibility.',
  pageCount: 95,
  coverImage: '/static/mock-images/report-hero.jpg',
  downloadUrl: '/static/mock-reports/report-1.pdf',
  authors: [
    { id: 'author-1', name: 'Test Author One' },
    { id: 'author-2', name: 'Test Author Two' },
  ],
  sections: [
    {
      id: 'sec-1',
      title: 'Introduction',
      content: '<p>This is the introduction.</p>',
    },
  ],
  tags: ['MedTech', 'Policy'],
  stats: {
    downloads: 1234,
    views: 5678,
    shares: 890,
    readingTime: '15 min read',
    lastUpdated: '2025-09-15',
  },
  keyFindings: ['Finding 1', 'Finding 2'],
};

const MOCK_EVENT_1: Event = {
  id: 'event-1',
  slug: 'test-event-ai-safety',
  title: 'Test Event: AI Safety Evaluation Workshop',
  category: { id: 'cat-event-1', name: 'Webinar' },
  schedule: {
    start: '2025-11-19T14:30:00Z',
    end: '2025-11-19T17:35:00Z',
    timeZone: 'Australia/Melbourne',
  },
  status: 'scheduled',
  format: 'hybrid',
  location: {
    display: 'Melbourne, VIC',
  },
  summary: 'A hands-on session exploring case studies and expert talks.',
  descriptionHtml: '<p>Full description of the AI Safety workshop.</p>',
  imageUrl: '/static/mock-images/event-hero.jpg',
  // `cta` is empty to ensure the "View Details" button renders
  cta: {},
  counts: { attendees: 50, capacity: 100, spotsLeft: 50 },
  tags: ['AI', 'Safety', 'Workshop'],
  keyHighlights: [],
  communityFocus: [],
  benefits: [],
  speakers: [],
  faqs: [],
  similarEvents: [],
};

const MOCK_MEDIA_CARD_1 = {
  id: 'media-1',
  title: 'Webinar: Shipping Accessible Design Systems',
  description:
    'Practical patterns, audit checklists, and real-world case studies.',
  duration: '38:12',
  thumbnail: '/static/mock-images/media/webinar-accessibility.jpg',
  thumbnailAlt: 'Speaker presenting accessibility checklist',
  type: 'webinar',
  category: 'webinar',
  trending: true,
  trendingRank: 3,
  featured: false,
  publishedAt: '2025-10-15',
  author: 'Alex Chen',
  views: '1.2k',
  tags: ['Accessibility', 'Design Systems', 'Web'],
};

const MOCK_MEDIA_1: MediaDetailedItem = {
  id: 'media-1',
  title: 'Test Media: Presentation: Observability Playbook',
  description:
    'Practical insights and takeaways across the region for observability.',
  duration: '22:49',
  thumbnail: {
    url: '/static/mock-images/media-hero.jpg',
    alt: 'Observability Playbook',
  },
  type: 'presentation',
  publishedAt: '2025-10-20',
  author: 'Test Presenter',
  views: 1337,
  tags: ['DevOps', 'Observability'],
  videoUrl: 'https://example.com/video.mp4',
  relatedMedia: [],
};

const API_URL = 'http://localhost:3001';

// --- E2E TEST SUITE ---

test.describe('Content Hub E2E Flow', () => {
  /**
   * Before each test:
   * 1. Set the auth cookie to bypass login.
   * 2. Mock all API endpoints needed for the Content Hub pages.
   */
  test.beforeEach(async ({ page, context }) => {
    // 1. Set Auth Cookie
    await context.addCookies([
      {
        name: 'auth_token',
        value: 'mock-e2e-test-token-comprehensive',
        domain: 'localhost',
        path: '/',
      },
    ]);

    // 2. Mock API routes
    // --- NEWS ---
    await page.route(`${API_URL}/api/content/news/get*`, async (route) => {
      await route.fulfill({ json: { data: [MOCK_NEWS_1] } });
    });
    await page.route(`${API_URL}/api/content/news/news-1`, async (route) => {
      await route.fulfill({ json: { data: MOCK_NEWS_1 } });
    });

    // --- REPORTS ---
    await page.route(`${API_URL}/api/content/reports/get*`, async (route) => {
      await route.fulfill({ json: { data: [MOCK_REPORT_1] } });
    });
    await page.route(
      `${API_URL}/api/content/reports/report-1`,
      async (route) => {
        await route.fulfill({ json: { data: MOCK_REPORT_1 } });
      },
    );

    // --- EVENTS ---
    await page.route(`${API_URL}/api/content/events/get*`, async (route) => {
      await route.fulfill({ json: { data: [MOCK_EVENT_1] } });
    });
    await page.route(`${API_URL}/api/content/events?*`, async (route) => {
      await route.fulfill({ json: { data: [MOCK_EVENT_1] } });
    });
    await page.route(`${API_URL}/api/content/events/event-1`, async (route) => {
      await route.fulfill({ json: { data: MOCK_EVENT_1 } });
    });

    // --- MEDIA ---
    await page.route(`${API_URL}/api/content/medias/get*`, async (route) => {
      await route.fulfill({ json: { data: [MOCK_MEDIA_CARD_1] } });
    });
    await page.route(`${API_URL}/api/content/media/featured`, async (route) => {
      await route.fulfill({ json: { data: MOCK_MEDIA_CARD_1 } });
    });
    await page.route(`${API_URL}/api/content/medias/media-1`, async (route) => {
      await route.fulfill({ json: { data: MOCK_MEDIA_1 } });
    });
  });

  /**
   * Verifies the Home page loads and checks card navigation.
   */
  test('should navigate the Home page and check card links', async ({
    page,
  }) => {
    await page.goto('/content-hub');
    await expect(page).toHaveURL('/content-hub');

    // 1. Find the "Personalized" section
    const personalizedSection = page.locator('section', {
      has: page.getByRole('heading', { name: 'Personalized For You' }),
    });

    // Wait for dynamic content in the first section to load.
    // This stabilizes the test by ensuring API calls are complete.
    await expect(
      personalizedSection.getByRole('link', { name: 'Read More' }),
    ).toBeVisible();

    // 2. Headings Verification
    await expect(
      page.getByRole('heading', { name: 'Personalized For You' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Trending' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Latest News' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Latest Reports' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Upcoming Events' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Latest Media' }),
    ).toBeVisible();

    // 3. Click the "medium" News card
    await personalizedSection.getByRole('link', { name: 'Read More' }).click();

    // 4. Verify detail page
    await expect(page).toHaveURL('/content-hub/news/news-1');

    // 5. Go back to Home page
    await page.goto('/content-hub');

    // 6. Find and click the "compact" News card
    const latestNewsSection = page.locator('section', {
      has: page.getByRole('heading', { name: 'Latest News' }),
    });
    // Wait for the compact card to be visible before clicking
    await expect(
      latestNewsSection.getByRole('link', { name: MOCK_NEWS_1.title }),
    ).toBeVisible();
    await latestNewsSection
      .getByRole('link', { name: MOCK_NEWS_1.title })
      .click();

    // 7. Verify detail page
    await expect(page).toHaveURL('/content-hub/news/news-1');
  });

  /**
   * Navigates to the News tab and verifies its content and card link.
   */
  test('should navigate to News page and check card link', async ({ page }) => {
    await page.goto('/content-hub');

    // Use .first() to select the main nav link, avoiding ambiguity
    await page.getByRole('link', { name: 'News' }).first().click();
    await expect(page).toHaveURL('/content-hub/news');

    // 1. Wait for dynamic content (the button) as a synchronization point.
    const topStoriesSection = page.locator('section', {
      has: page.getByRole('heading', { name: 'Top Stories' }),
    });
    await expect(
      topStoriesSection.getByRole('button', { name: 'Read More' }),
    ).toBeVisible();

    // 2. Now it is safe to verify the other headings
    await expect(
      page.getByRole('heading', { name: 'Top Stories' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: "Editor's Pick" }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Latest Industry Update' }),
    ).toBeVisible();

    // 3. Click the button
    await topStoriesSection.getByRole('button', { name: 'Read More' }).click();

    // 4. Verify detail page
    await expect(page).toHaveURL('/content-hub/news/news-1');
  });

  /**
   * Navigates to the Reports tab and verifies its content and card link.
   */
  test('should navigate to Reports page and check card link', async ({
    page,
  }) => {
    await page.goto('/content-hub');

    await page.getByRole('link', { name: 'Reports' }).click();
    await expect(page).toHaveURL('/content-hub/reports');

    // 1. Wait for dynamic content as a synchronization point.
    const featuredReportSection = page.locator('section', {
      has: page.getByRole('heading', { name: 'Featured Report' }),
    });
    await expect(
      featuredReportSection.getByRole('button', { name: 'Preview' }),
    ).toBeVisible();

    // 2. Now it is safe to verify the other headings
    await expect(
      page.getByRole('heading', { name: 'Featured Report' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Most Downloaded' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Latest Reports' }),
    ).toBeVisible();

    // 3. Click the "Featured Report" card
    await featuredReportSection
      .getByRole('button', { name: 'Preview' })
      .click();

    // 4. Verify detail page
    await expect(page).toHaveURL('/content-hub/reports/report-1');
  });

  /**
   * Navigates to the Events tab and verifies its content and card link.
   */
  test('should navigate to Events page and check card link', async ({
    page,
  }) => {
    // Navigate directly to the Events page
    await page.goto('/content-hub/events');

    // 1. Wait for dynamic content as a synchronization point.
    const featuredEventSection = page.locator('section', {
      has: page.getByRole('heading', { name: 'Featured Event' }),
    });
    await expect(
      featuredEventSection.getByRole('button', { name: 'View Details' }),
    ).toBeVisible();

    // 2. Now it is safe to verify the other headings
    await expect(
      page.getByRole('heading', { name: 'Featured Event' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Calendar View' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'All Upcoming Events' }),
    ).toBeVisible();

    // 3. Click the "Featured Event" card
    await featuredEventSection
      .getByRole('button', { name: 'View Details' })
      .click();

    // 4. Verify detail page
    await expect(page).toHaveURL('/content-hub/events/event-1');
  });

  /**
   * Navigates to the Media tab and verifies its content and card link.
   */
  test('should navigate to Media page and check card link', async ({
    page,
  }) => {
    await page.goto('/content-hub');

    // Note: The nav item is "Medias" but the page is "Media"
    await page.getByRole('link', { name: 'Medias' }).click();
    await expect(page).toHaveURL('/content-hub/medias');

    // 1. Wait for dynamic content as a synchronization point.
    const featuredMediaSection = page.locator('section', {
      has: page.getByRole('heading', { name: 'Featured Media' }),
    });
    await expect(
      featuredMediaSection.getByRole('button', { name: 'Watch Now' }),
    ).toBeVisible();

    // 2. Now it is safe to verify the other headings
    await expect(
      page.getByRole('heading', { name: 'Featured Media' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Trending Media' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Latest Media' }),
    ).toBeVisible();

    // 3. Find and click the "Featured Media" card
    await featuredMediaSection
      .getByRole('button', { name: 'Watch Now' })
      .click();

    // 4. Verify detail page
    await expect(page).toHaveURL('/content-hub/medias/media-1');
  });
});
