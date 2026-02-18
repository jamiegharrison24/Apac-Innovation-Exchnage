/**
 * @file E2E tests for the AI Assistant Chatbot page.
 *
 * This suite verifies the following user flows:
 * 1. Initial load and welcome message.
 * 2. Sending a message and receiving a response.
 * 3. Using a suggestion chip to send a message.
 * 4. Graceful handling of a message send failure and a successful retry.
 * 5. Clearing the chat to start a new session.
 *
 * The tests use Playwright's network interception (`page.route`) to
 * mock all API calls to `/api/chatbot`.
 */

import { test, expect } from '@playwright/test';

// --- MOCK DATA & TYPES ---

interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  createdAt: string;
}

/** Helper function to create a mock API response payload. */
const createMockResponse = (messages: ChatMessage[]) => ({
  messages,
});

const WELCOME_MESSAGE =
  "👋 Hello! I'm your AI assistant. How can I help you today? I can provide resources on technical skills like Frontend Development, or business topics like Marketing Strategy.";

// --- E2E TEST SUITE ---

test.describe('AI Assistant Chat Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the chatbot page before each test
    await page.goto('/chatbot');
  });

  test('should load and display the welcome message', async ({ page }) => {
    // Define a locator for assistant messages
    const assistantMessageLocator = page.locator(
      'div[class*="bg-white"][class*="border-gray-200"]',
    );

    // Mock the initial history call to return an empty array
    await page.route('**/api/chatbot?session_id=*', async (route) => {
      await route.fulfill({ status: 200, json: createMockResponse([]) });
    });

    // Wait for the initial typing indicator to appear...
    await expect(page.getByText('Assistant is typing...')).toBeVisible();
    // ...and then disappear. This confirms the welcome sequence is complete.
    await expect(page.getByText('Assistant is typing...')).not.toBeVisible({
      timeout: 10000,
    });

    // Assert that the welcome message is now visible
    const welcomeBubble = assistantMessageLocator.filter({
      hasText: WELCOME_MESSAGE,
    });
    await expect(welcomeBubble).toBeVisible();
  });

  test('should send a message and receive a response', async ({ page }) => {
    // Define locators specific to user/assistant bubbles
    const userMessageLocator = page.locator('div[class*="bg-gradient-to-r"]');
    const assistantMessageLocator = page.locator(
      'div[class*="bg-white"][class*="border-gray-200"]',
    );

    // 1. Arrange: Mock APIs
    // Mock history to be empty
    await page.route('**/api/chatbot?session_id=*', async (route) => {
      await route.fulfill({ status: 200, json: createMockResponse([]) });
    });

    // Mock the POST call to return a new history
    await page.route('**/api/chatbot', async (route) => {
      const requestBody = route.request().postDataJSON();
      const userMessage: ChatMessage = {
        id: 'msg-user-1',
        content: requestBody.message,
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      const assistantResponse: ChatMessage = {
        id: 'msg-assist-1',
        content: 'This is a mock response to "Hello!"',
        role: 'assistant',
        createdAt: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        json: createMockResponse([userMessage, assistantResponse]),
      });
    });

    // Wait for the welcome message to load
    await expect(assistantMessageLocator.first()).toBeVisible({
      timeout: 10000,
    });

    // 2. Act: Send a message
    await page.getByLabel('Chat message input').fill('Hello!');
    await page.getByRole('button', { name: 'Send message' }).click();

    // 3. Assert: Check for the response
    const assistantBubble = assistantMessageLocator.filter({
      hasText: 'This is a mock response to "Hello!"',
    });

    // Wait for the assistant's response. This proves the API call is complete.
    await expect(assistantBubble).toBeVisible({ timeout: 10000 });

    // Now that the page is stable, check for the user's "sent" message
    const userMessageSent = userMessageLocator
      .filter({ has: page.getByText('Hello!', { exact: true }) })
      .filter({ has: page.getByTestId('check-circle') }); // Look for the "sent" checkmark

    await expect(userMessageSent).toBeVisible();
  });

  test('should use a suggestion chip to send a message', async ({ page }) => {
    const userMessageLocator = page.locator('div[class*="bg-gradient-to-r"]');
    const assistantMessageLocator = page.locator(
      'div[class*="bg-white"][class*="border-gray-200"]',
    );

    // 1. Arrange: Mock APIs
    await page.route('**/api/chatbot?session_id=*', async (route) => {
      await route.fulfill({ status: 200, json: createMockResponse([]) });
    });

    await page.route('**/api/chatbot', async (route) => {
      const userMessage: ChatMessage = {
        id: 'msg-user-1',
        content: 'I need help with Frontend Development',
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      const assistantResponse: ChatMessage = {
        id: 'msg-assist-1',
        content: 'Mock response about Frontend Development.',
        role: 'assistant',
        createdAt: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        json: createMockResponse([userMessage, assistantResponse]),
      });
    });

    // Wait for the suggestion chip to be visible
    const suggestion = page.getByRole('button', {
      name: 'Frontend Development',
    });
    await expect(suggestion).toBeVisible({ timeout: 10000 });

    // 2. Act: Click the suggestion
    await suggestion.click();

    // 3. Assert: Check for the response
    const assistantBubble = assistantMessageLocator.filter({
      hasText: 'Mock response about Frontend Development.',
    });

    // Wait for the assistant's response as our synchronization point
    await expect(assistantBubble).toBeVisible({ timeout: 10000 });

    // Now check for the user's corresponding "sent" message
    const userMessageSent = userMessageLocator
      .filter({
        has: page.getByText('I need help with Frontend Development', {
          exact: true,
        }),
      })
      .filter({ has: page.getByTestId('check-circle') }); // Look for the "sent" checkmark

    await expect(userMessageSent).toBeVisible();
  });

  test('should fail to send, show retry, and succeed on retry', async ({
    page,
  }) => {
    const userMessageLocator = page.locator('div[class*="bg-gradient-to-r"]');
    const assistantMessageLocator = page.locator(
      'div[class*="bg-white"][class*="border-gray-200"]',
    );

    // 1. Arrange: Load Page
    await page.route('**/api/chatbot?session_id=*', async (route) => {
      await route.fulfill({ status: 200, json: createMockResponse([]) });
    });
    await expect(assistantMessageLocator.first()).toBeVisible({
      timeout: 10000,
    });

    // 2. Act 1: Fail the first send
    // Mock the POST call to fail *once*
    await page.route(
      '**/api/chatbot',
      async (route) => {
        await route.fulfill({ status: 500 }); // Simulate a server error
      },
      { times: 1 }, // Apply this mock only once
    );

    await page.getByLabel('Chat message input').fill('Test message');
    await page.getByRole('button', { name: 'Send message' }).click();

    // 3. Assert 1: Check for failure state
    // Wait for the global error message to appear as our "settle" point
    await expect(
      page.getByText('Failed to send message. Please try again.'),
    ).toBeVisible();

    // Now check that the message bubble shows the "Retry" button
    const userMessageBubble = userMessageLocator.filter({
      has: page.getByText('Test message', { exact: true }),
    });
    await expect(userMessageBubble).toBeVisible();

    const retryButton = userMessageBubble.getByRole('button', {
      name: 'Retry sending message',
    });
    await expect(retryButton).toBeVisible();

    // 4. Act 2: Succeed on retry
    // Mock the *next* POST call to succeed
    await page.route('**/api/chatbot', async (route) => {
      const userMessage: ChatMessage = {
        id: 'msg-user-1',
        content: 'Test message',
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      const assistantResponse: ChatMessage = {
        id: 'msg-assist-1',
        content: 'Mock response after retry.',
        role: 'assistant',
        createdAt: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        json: createMockResponse([userMessage, assistantResponse]),
      });
    });

    await retryButton.click();

    // 5. Assert 2: Check for success state
    const assistantBubble = assistantMessageLocator.filter({
      hasText: 'Mock response after retry.',
    });

    // Wait for the assistant's response to appear
    await expect(assistantBubble).toBeVisible({ timeout: 10000 });

    // Check that the user message is now in a "sent" state
    const userMessageSent = userMessageLocator
      .filter({ has: page.getByText('Test message', { exact: true }) })
      .filter({ has: page.getByTestId('check-circle') });

    await expect(userMessageSent).toBeVisible();
    await expect(retryButton).not.toBeVisible();

    // Asserts that the global error message is cleared on a successful retry.
    // This requires the setError(null) fix in ChatBot.tsx's handleRetry function.
    await expect(
      page.getByText('Failed to send message. Please try again.'),
    ).not.toBeVisible();
  });

  test('should clear the chat and start a new session', async ({ page }) => {
    const userMessageLocator = page.locator('div[class*="bg-gradient-to-r"]');
    const assistantMessageLocator = page.locator(
      'div[class*="bg-white"][class*="border-gray-200"]',
    );

    // 1. Arrange: Send a message to populate the chat
    await page.route('**/api/chatbot?session_id=*', async (route) => {
      await route.fulfill({ status: 200, json: createMockResponse([]) });
    });
    await expect(assistantMessageLocator.first()).toBeVisible({
      timeout: 10000,
    });

    await page.route('**/api/chatbot', async (route) => {
      const userMessage: ChatMessage = {
        id: 'msg-user-1',
        content: 'Message to be cleared',
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      const assistantResponse: ChatMessage = {
        id: 'msg-assist-1',
        content: 'Response to be cleared',
        role: 'assistant',
        createdAt: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        json: createMockResponse([userMessage, assistantResponse]),
      });
    });

    await page.getByLabel('Chat message input').fill('Message to be cleared');
    await page.getByRole('button', { name: 'Send message' }).click();

    // Wait for the chat to be populated
    const userMessageSent = userMessageLocator
      .filter({ hasText: 'Message to be cleared' })
      .filter({ has: page.getByTestId('check-circle') });
    const assistantBubble = assistantMessageLocator.filter({
      hasText: 'Response to be cleared',
    });
    await expect(assistantBubble).toBeVisible();
    await expect(userMessageSent).toBeVisible();

    // 2. Act: Click the "Clear Chat" button
    await page.getByRole('button', { name: 'Clear Chat' }).click();

    // 3. Assert: Check for the new session state
    // Wait for the typing indicator. This proves the clearChat() function has run.
    await expect(page.getByText('Assistant is typing...')).toBeVisible();

    // Now it's safe to check that the old messages are gone
    await expect(userMessageSent).not.toBeVisible();
    await expect(assistantBubble).not.toBeVisible();

    // And finally, wait for the new welcome message to appear
    const welcomeBubble = assistantMessageLocator.filter({
      hasText: WELCOME_MESSAGE,
    });
    await expect(welcomeBubble).toBeVisible({ timeout: 10000 });
  });
});
