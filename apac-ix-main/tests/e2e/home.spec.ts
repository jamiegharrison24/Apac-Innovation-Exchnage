/**
 * @file E2E tests for the Homepage.
 *
 * This suite verifies that the Homepage correctly displays different content
 * and handles navigation based on the user's authentication state.
 *
 * These tests assume that authentication middleware is bypassed
 * (e.g., via a `NEXT_PUBLIC_TESTING=true` environment variable).
 */

import { test, expect } from '@playwright/test';

test.describe('Homepage - Logged-Out (Guest) State', () => {
  test('should display guest hero links and navigate directly to content', async ({
    page,
  }) => {
    await page.goto('/');

    // 1. Verify hero section links for a guest user
    await expect(page.getByRole('link', { name: 'Get Started' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Explore Contents' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Chat with AI Assistant' }),
    ).not.toBeVisible();

    // 2. Verify platform card navigation
    // Find the "Latest News & Updates" card
    const newsCard = page.locator('div').filter({
      has: page.getByRole('heading', { name: 'Latest News & Updates' }),
    });

    // Click the link within the card
    await newsCard.getByRole('link', { name: 'View News' }).click();

    // Assert navigation to the content page (since middleware is bypassed)
    await expect(page).toHaveURL('/content-hub/news');
  });
});

test.describe('Homepage - Logged-In (Authenticated) State', () => {
  // Set an auth cookie before each test in this describe block
  // to simulate an authenticated user session.
  test.beforeEach(async ({ context }) => {
    await context.addCookies([
      {
        name: 'auth_token',
        value: 'mock-e2e-test-token',
        domain: 'localhost', // Or your app's domain
        path: '/',
      },
    ]);
  });

  test('should display user hero links and navigate platform cards to content', async ({
    page,
  }) => {
    await page.goto('/');

    // 1. Verify hero section links for an authenticated user
    await expect(
      page.getByRole('link', { name: 'Explore Contents' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Chat with AI Assistant' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Get Started' }),
    ).not.toBeVisible();

    // 2. Verify platform card navigation
    // Find the "Current Research & Reports" card
    const reportsCard = page.locator('div').filter({
      has: page.getByRole('heading', { name: 'Current Research & Reports' }),
    });

    // Click the link within the card
    await reportsCard.getByRole('link', { name: 'View Reports' }).click();

    // Assert navigation to the correct content page
    await expect(page).toHaveURL('/content-hub/reports');
  });
});
