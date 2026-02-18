/**
 * @file E2E tests for the Profile Discovery page.
 *
 * This suite verifies the core functionality of the profile discovery feature,
 * including searching, sorting, and filtering.
 *
 * It is split into two contexts:
 * 1. Guest (Logged Out): Verifies that guests see default results and that
 * authenticated features (like "Recommended" sort) are disabled.
 * 2. Authenticated: Verifies that a logged-in user sees their default sort
 * ("Recommended") and can use all features, including filters and
 * personalized sort popovers.
 *
 * All API calls are mocked using `page.route()`.
 */

import { test, expect } from '@playwright/test';

// --- MOCK DATA ---

const MOCK_PROFILE_1 = {
  id: 'profile-1',
  firstName: 'Alex',
  lastName: 'Johnson',
  displayName: 'Alex (AJ) Johnson',
  profileImageUrl: null,
  currentEmployment: {
    jobTitle: 'Software Engineer',
    company: 'TechCorp',
    location: 'Melbourne, Australia',
    primaryIndustrySector: 'Technology',
  },
  availability: { status: 'Available' },
  privacySettings: { profileVisibility: 'public' },
  languagesSpoken: ['English', 'Mandarin'],
  industryFocus: ['SaaS', 'FinTech'],
  geographicPreferences: ['Australia', 'Singapore'],
  skills: [
    { skill: { name: 'JavaScript' }, type: 'known' },
    { skill: { name: 'React' }, type: 'known' },
  ],
};

const MOCK_PROFILE_2 = {
  id: 'profile-2',
  firstName: 'Jane',
  lastName: 'Smith',
  displayName: 'Dr. Jane Smith',
  profileImageUrl: null,
  currentEmployment: {
    jobTitle: 'Data Scientist',
    company: 'DataGen',
    location: 'Sydney, Australia',
    primaryIndustrySector: 'Data Science',
  },
  availability: { status: 'Busy' },
  privacySettings: { profileVisibility: 'members' },
  languagesSpoken: ['English'],
  industryFocus: ['AI', 'Healthcare'],
  geographicPreferences: ['Australia'],
  skills: [
    { skill: { name: 'Python' }, type: 'known' },
    { skill: { name: 'Machine Learning' }, type: 'known' },
  ],
};

// --- Mock API Responses ---
const MOCK_USER_STATUS_LOGGED_OUT = {
  success: false,
  message: 'Not authenticated',
};

const MOCK_USER_STATUS_LOGGED_IN = {
  success: true,
  data: {
    id: 'user-self-123',
    email: 'test@example.com',
    isEmailVerified: true,
    onboardingCompleted: true,
  },
};

const MOCK_USER_SKILLS = {
  success: true,
  data: {
    skills: [
      { skill: { name: 'JavaScript' }, type: 'known' },
      { skill: { name: 'Python' }, type: 'needed' },
    ],
  },
};

/** Helper function to create a mock API response for profile discovery. */
const MOCK_DISCOVER_RESPONSE = (
  profiles: any[],
  totalPages = 1,
  total = 2,
) => ({
  success: true,
  data: profiles,
  pagination: {
    page: 1,
    totalPages: totalPages,
    total: total,
  },
});

// Mock reference data for the filter sheet
const MOCK_REFERENCE_SKILLS = {
  success: true,
  data: [
    { id: 'skill-1', name: 'JavaScript', category: 'Tech' },
    { id: 'skill-2', name: 'Python', category: 'Tech' },
    { id: 'skill-3', name: 'Marketing', category: 'Business' },
  ],
};
const MOCK_REFERENCE_REGIONS = {
  success: true,
  data: ['Australia', 'Singapore', 'China'],
};
const MOCK_REFERENCE_LANGUAGES = {
  success: true,
  data: ['English', 'Mandarin', 'Japanese'],
};
const MOCK_REFERENCE_INDUSTRIES = {
  success: true,
  data: ['Technology', 'Healthcare', 'FinTech', 'SaaS'],
};
// --- [End of Mock Data] ---

/**
 * Tests the Profile Discovery page experience for a logged-out guest user.
 */
test.describe('Profile Discovery - Guest (Logged Out)', () => {
  test.beforeEach(async ({ page }) => {
    // Mock all API calls required for the page to load in a guest state
    await page.route('**/api/auth/user/status', (route) =>
      route.fulfill({ status: 401, json: MOCK_USER_STATUS_LOGGED_OUT }),
    );
    await page.route('**/api/profile/skills/all', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_SKILLS }),
    );
    await page.route('**/api/reference-data/regions', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_REGIONS }),
    );
    await page.route('**/api/reference-data/languages', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_LANGUAGES }),
    );
    await page.route('**/api/reference-data/industries', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_INDUSTRIES }),
    );
  });

  test('should load profiles, default to "Most Recent", and show disabled auth sort options', async ({
    page,
  }) => {
    // 1. Arrange: Mock the main discover call for the default sort
    await page.route(
      '**/api/profile/discover?sortBy=recent**',
      async (route) => {
        await route.fulfill({
          json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_1, MOCK_PROFILE_2]),
        });
      },
    );

    // Define a locator for the main results grid to avoid ambiguity
    const resultsGrid = page.locator('#profile-results');

    // 2. Act: Navigate to the page
    await page.goto('/profile/discover');

    // 3. Assert:
    // Wait for a profile heading to appear; this confirms the page is loaded
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).toBeVisible({
      timeout: 10000,
    });

    // Check that the sort defaults to "Most Recent"
    const sortButton = page
      .getByRole('combobox')
      .filter({ hasText: 'Most Recent' });
    await expect(sortButton).toBeVisible();

    // Check that auth-required sort options are visibly disabled
    await sortButton.click();
    const recommendedOption = page.getByRole('option', { name: 'Recommended' });
    const skillMatchOption = page.getByRole('option', {
      name: 'Skill Exchange',
    });

    await expect(recommendedOption).toBeVisible();
    expect(await recommendedOption.isDisabled()).toBe(true);
    expect(await skillMatchOption.isDisabled()).toBe(true);
  });

  test('should search for a profile', async ({ page }) => {
    // 1. Arrange: Mock initial load and search results
    await page.route('**/api/profile/discover?sortBy=recent**', (route) =>
      route.fulfill({
        json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_1, MOCK_PROFILE_2]),
      }),
    );
    await page.route('**/api/profile/discover?**search=Smith**', (route) =>
      route.fulfill({
        json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_2]),
      }),
    );

    const resultsGrid = page.locator('#profile-results');

    // 2. Act: Navigate and perform a search
    await page.goto('/profile/discover');
    // Wait for the initial profile to be visible
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).toBeVisible({
      timeout: 10000,
    });

    const searchBar = page.getByPlaceholder(
      'Search profiles by name, company, or skills..',
    );
    await searchBar.fill('Smith');

    // 3. Assert: Wait for UI to update and show correct results
    // Wait for the old profile to disappear
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).not.toBeVisible({ timeout: 10000 });

    // Assert that the new profile is now visible
    await expect(
      resultsGrid.getByRole('heading', { name: 'Jane Smith' }),
    ).toBeVisible();
  });

  test('should show empty state when no profiles are found', async ({
    page,
  }) => {
    // 1. Arrange: Mock the discover call to return an empty array
    await page.route('**/api/profile/discover**', async (route) => {
      await route.fulfill({
        json: MOCK_DISCOVER_RESPONSE([]),
      });
    });

    // 2. Act: Navigate to the page
    await page.goto('/profile/discover');

    // 3. Assert:
    // Wait for the loading skeleton to disappear first
    await expect(page.getByLabel('Loading profiles')).not.toBeVisible({
      timeout: 10000,
    });

    // Now, assert that the empty state message is visible
    await expect(
      page.getByRole('heading', { name: 'No profiles found' }),
    ).toBeVisible();
  });
});

/**
 * Tests the Profile Discovery page experience for a logged-in user.
 */
test.describe('Profile Discovery - Authenticated', () => {
  test.beforeEach(async ({ page, context }) => {
    // 1. Set Auth Cookie to simulate a logged-in user
    await context.addCookies([
      {
        name: 'auth_token',
        value: 'mock-test-token',
        domain: 'localhost',
        path: '/',
      },
    ]);

    // 2. Mock all API calls for the authenticated state
    await page.route('**/api/auth/user/status', (route) =>
      route.fulfill({ json: MOCK_USER_STATUS_LOGGED_IN }),
    );
    await page.route(
      `**/api/profile/${MOCK_USER_STATUS_LOGGED_IN.data.id}`,
      (route) => route.fulfill({ json: MOCK_USER_SKILLS }),
    );
    await page.route('**/api/profile/skills/all', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_SKILLS }),
    );
    await page.route('**/api/reference-data/regions', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_REGIONS }),
    );
    await page.route('**/api/reference-data/languages', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_LANGUAGES }),
    );
    await page.route('**/api/reference-data/industries', (route) =>
      route.fulfill({ json: MOCK_REFERENCE_INDUSTRIES }),
    );
  });

  test('should default to "Recommended" and apply a filter', async ({
    page,
  }) => {
    // 1. Arrange: Mock initial and filtered loads
    await page.route('**/api/profile/discover?sortBy=recommended**', (route) =>
      route.fulfill({
        json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_1, MOCK_PROFILE_2]),
      }),
    );
    await page.route(
      '**/api/profile/discover?**knownSkills=Python**',
      (route) =>
        route.fulfill({
          json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_2]),
        }),
    );

    const resultsGrid = page.locator('#profile-results');

    // 2. Act: Navigate, open filter sheet, and apply a filter
    await page.goto('/profile/discover');
    // Wait for data to load
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).toBeVisible({
      timeout: 10000,
    });

    // Check default sort is "Recommended"
    const sortButton = page
      .getByRole('combobox')
      .filter({ hasText: 'Recommended' });
    await expect(sortButton).toBeVisible();

    // Open filter sheet and apply a filter
    await page.getByRole('button', { name: 'Filters' }).click();
    await expect(page.getByText('Refine your search')).toBeVisible();
    await page.getByRole('checkbox', { name: 'Python' }).click();
    await page.getByRole('button', { name: 'Apply Filters' }).click();

    // 3. Assert: Check that the UI updates correctly
    // Wait for the old profile to disappear
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).not.toBeVisible({
      timeout: 10000,
    });
    // Assert new profile is visible
    await expect(
      resultsGrid.getByRole('heading', { name: 'Jane Smith' }),
    ).toBeVisible();

    // Check for the "active filter" chip
    await expect(page.getByText('Known: Python')).toBeVisible();
  });

  test('should change sort to "Skill Exchange" and show info popover', async ({
    page,
  }) => {
    // 1. Arrange: Mock initial and sorted loads
    await page.route('**/api/profile/discover?sortBy=recommended**', (route) =>
      route.fulfill({
        json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_1]),
      }),
    );
    await page.route(
      '**/api/profile/discover?sortBy=skill-exchange**',
      async (route) => {
        await route.fulfill({
          json: MOCK_DISCOVER_RESPONSE([MOCK_PROFILE_2]),
        });
      },
    );

    const resultsGrid = page.locator('#profile-results');

    // 2. Act: Navigate and change the sort
    await page.goto('/profile/discover');
    // Wait for initial load
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).toBeVisible({
      timeout: 10000,
    });

    // Change the sort
    await page.getByRole('combobox').filter({ hasText: 'Recommended' }).click();
    await page.getByRole('option', { name: 'Skill Exchange' }).click();

    // 3. Assert: Check that the UI updates
    // Wait for the old profile to disappear
    await expect(
      resultsGrid.getByRole('heading', { name: 'Alex Johnson' }),
    ).not.toBeVisible({
      timeout: 10000,
    });
    // Assert new profile is visible
    await expect(
      resultsGrid.getByRole('heading', { name: 'Jane Smith' }),
    ).toBeVisible();

    // Check the info popover for the correct skill details
    await page.getByLabel('Sort information').click();

    // Find the section for "Known Skills"
    const knownSkillsSection = page.locator('div').filter({
      has: page.getByText('Your Known Skills (that others need):'),
    });
    // Find the section for "Needed Skills"
    const neededSkillsSection = page.locator('div').filter({
      has: page.getByText('Skills You Need (that others have):'),
    });

    // Assert that the text exists *within* its specific section
    await expect(knownSkillsSection.getByText('JavaScript')).toBeVisible();
    await expect(neededSkillsSection.getByText('Python')).toBeVisible();
  });
});
