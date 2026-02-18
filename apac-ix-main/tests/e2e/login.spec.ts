/**
 * @file E2E tests for the Login Flow.
 *
 * This suite verifies:
 * 1. A successful login redirects to the content hub and sets an auth cookie.
 * 2. A failed login (invalid credentials) shows the correct error message.
 * 3. A login with an unverified email shows the correct error message.
 *
 * All API calls are mocked using `page.route()`.
 */

import { test, expect } from '@playwright/test';

// Define the mock API responses for different login scenarios
const MOCK_API_RESPONSES = {
  loginSuccess: {
    token: 'mock-jwt-token-12345',
    message: 'Login successful',
  },
  statusVerifiedOnboarded: {
    success: true,
    data: {
      id: 'user-123',
      email: 'user@example.com',
      isEmailVerified: true,
      onboardingCompleted: true,
      profileCompletionPercentage: 100,
    },
  },
  statusNotVerified: {
    success: true,
    data: {
      id: 'user-456',
      email: 'unverified@example.com',
      isEmailVerified: false,
      onboardingCompleted: false,
      profileCompletionPercentage: 10,
    },
  },
  loginFailed: {
    message: 'Invalid email or password.',
  },
};

test.describe('Login Flow', () => {
  test('should log in successfully and redirect to content hub', async ({
    page,
  }) => {
    // --- Arrange ---
    // 1. Mock the POST /api/auth/login call to succeed
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_API_RESPONSES.loginSuccess),
      });
    });

    // 2. Mock the subsequent GET /api/auth/user/status call
    // This is called by the form *after* a successful login
    await page.route('**/api/auth/user/status', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_API_RESPONSES.statusVerifiedOnboarded),
      });
    });

    // --- Act ---
    await page.goto('/login');
    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('Password123!');
    await page.getByRole('button', { name: 'Login' }).click();

    // --- Assert ---
    // Expect the client-side logic to redirect to the content hub.
    // This test assumes middleware is bypassed for E2E testing.
    await expect(page).toHaveURL('/content-hub', { timeout: 10000 });

    // Verify the auth cookie was set correctly
    const cookies = await page.context().cookies();
    const authCookie = cookies.find((c) => c.name === 'auth_token');
    expect(authCookie).toBeDefined();
    expect(authCookie?.value).toBe('mock-jwt-token-12345');
  });

  test('should show "invalid credentials" error on failed login', async ({
    page,
  }) => {
    // --- Arrange ---
    // Mock the POST /api/auth/login call to fail
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_API_RESPONSES.loginFailed),
      });
    });

    // --- Act ---
    await page.goto('/login');
    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Login' }).click();

    // --- Assert ---
    // Page should not redirect
    await expect(page).toHaveURL('/login');

    // Check for the specific error message text
    const errorAlert = page.getByText(
      'Invalid email or password. Please check your credentials.',
    );
    await expect(errorAlert).toBeVisible();
  });

  test('should show "email not verified" error', async ({ page }) => {
    // --- Arrange ---
    // 1. Mock the login call to succeed
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_API_RESPONSES.loginSuccess),
      });
    });

    // 2. Mock the status call to return an unverified user
    await page.route('**/api/auth/user/status', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_API_RESPONSES.statusNotVerified),
      });
    });

    // --- Act ---
    await page.goto('/login');
    await page.getByLabel('Email').fill('unverified@example.com');
    await page.getByLabel('Password').fill('Password123!');
    await page.getByRole('button', { name: 'Login' }).click();

    // --- Assert ---
    // Page should not redirect
    await expect(page).toHaveURL('/login');

    // Check for the specific "not verified" error text
    const errorAlert = page.getByText(
      'Your email address is not verified. Please check your email inbox and click the verification link before logging in.',
    );
    await expect(errorAlert).toBeVisible();
  });
});
