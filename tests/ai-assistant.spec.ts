import { test, expect } from '../src/fixtures/testFixtures';
import { env } from '../src/utils/env';

test.describe('PCAI Module 3: AI Assistant Tests', () => {
  test.setTimeout(90000);

  test.beforeEach(async ({ page, loginPage, aiAssistantPage }) => {
    // 1. Navigate to Login Page
    await loginPage.gotoLoginPage();

    // 2. Authenticate as valid user
    await loginPage.login(env.VALID_USER_EMAIL, env.VALID_USER_PASSWORD);
    await page.waitForURL(/.*dashboard.*/, { timeout: 30000 });

    // 3. Navigate to AI Assistant module
    await aiAssistantPage.gotoAiAssistant();
  });

  test('TC-AI-001: Should navigate to AI Assistant module and render core interface', async ({ page, aiAssistantPage }) => {
    expect(page.url()).toContain('/ai-assistant');

    // Verify main header and subheading
    await expect(aiAssistantPage.pageHeaderTitle).toBeVisible();
    await expect(aiAssistantPage.assistantSubheading).toBeVisible();

    // Verify main chat input wrapper and textarea are rendered and visible
    await expect(aiAssistantPage.chatInputWrapper).toBeVisible();
    await expect(aiAssistantPage.chatInput).toBeVisible();

    // Verify side history panel is present
    await expect(aiAssistantPage.historyHeading).toBeVisible();
  });

  test('TC-AI-002: Should verify chat input field properties and user typing interaction', async ({ aiAssistantPage }) => {
    await expect(aiAssistantPage.chatInput).toBeVisible();

    const placeholder = await aiAssistantPage.chatInput.getAttribute('placeholder');
    expect(placeholder).toBeTruthy();

    const sampleQuery = 'How do I start a new utility service with PCAI?';
    await aiAssistantPage.chatInput.fill(sampleQuery);
    await expect(aiAssistantPage.chatInput).toHaveValue(sampleQuery);

    // Clear input
    await aiAssistantPage.chatInput.fill('');
    await expect(aiAssistantPage.chatInput).toHaveValue('');
  });

  test('TC-AI-003: Should render default quick prompt suggestions', async ({ aiAssistantPage }) => {
    await aiAssistantPage.dismissOverlays();

    // Prompt pills (e.g. Start Service, Stop Service, Payment Methods)
    await expect(aiAssistantPage.promptPills.first()).toBeVisible({ timeout: 10000 });
    const count = await aiAssistantPage.promptPills.count();
    expect(count).toBeGreaterThanOrEqual(1);

    const firstPillText = await aiAssistantPage.promptPills.first().textContent();
    expect(firstPillText?.trim().length).toBeGreaterThan(0);
  });

  test('TC-AI-004: Should verify Recent History panel presence and search capability', async ({ page, aiAssistantPage }) => {
    await aiAssistantPage.dismissOverlays();
    await expect(aiAssistantPage.historyHeading).toBeVisible({ timeout: 10000 });

    const searchBtn = page.locator('button:has-text("Search History"), button:has-text("Search")').first();
    if (await searchBtn.isVisible()) {
      await searchBtn.click();
      const searchInput = page.locator('input[placeholder*="Search"]').first();
      await expect(searchInput).toBeVisible();
      await searchInput.fill('service');
      await expect(searchInput).toHaveValue('service');
    }
  });

  test('TC-AI-005: Should send a query and render user message bubble in conversation', async ({ aiAssistantPage }) => {
    const testQuestion = 'What are the available payment options?';
    await aiAssistantPage.sendQuery(testQuestion);

    // Verify user message bubble appears in conversation
    await expect(aiAssistantPage.userMessageBubbles.last()).toBeVisible({ timeout: 20000 });
    const lastUserText = await aiAssistantPage.userMessageBubbles.last().textContent();
    expect(lastUserText).toContain(testQuestion);
  });

  test('TC-AI-006: Should click a prompt suggestion and trigger question submission', async ({ aiAssistantPage }) => {
    await aiAssistantPage.dismissOverlays();
    await expect(aiAssistantPage.promptPills.first()).toBeVisible({ timeout: 10000 });

    const clickedText = await aiAssistantPage.clickPromptSuggestion(0);
    expect(clickedText.length).toBeGreaterThan(0);

    // Verify a message bubble was generated
    await expect(aiAssistantPage.userMessageBubbles.last()).toBeVisible({ timeout: 20000 });
  });

  test('TC-AI-007: Should start a fresh session when clicking New Chat', async ({ page, aiAssistantPage }) => {
    await aiAssistantPage.sendQuery('Initial query to be cleared');
    await expect(aiAssistantPage.userMessageBubbles.last()).toBeVisible({ timeout: 20000 });

    // Look for New Chat action button or link
    const newChatBtn = page.locator('button:has(svg.lucide-square-pen), button:has-text("New Chat"), [title="New Chat"]').first();
    if (await newChatBtn.isVisible()) {
      await newChatBtn.click();
      // Chat input remains visible and cleared
      await expect(aiAssistantPage.chatInput).toBeVisible();
      await expect(aiAssistantPage.chatInput).toHaveValue('');
    }
  });
});
