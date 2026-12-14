import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object Model for PowerConnect AI (PCAI) AI Assistant Module (/ai-assistant).
 * Based on frontend implementation at pcai-frontend-development/src/containers/training/index.jsx
 */
export class AiAssistantPage extends BasePage {
  // Navigation & Header
  readonly pageHeaderTitle: Locator;
  readonly assistantSubheading: Locator;

  // Main Chat Input Elements
  readonly chatInput: Locator;
  readonly chatInputWrapper: Locator;
  readonly sendButton: Locator;

  // Quick Action Buttons
  readonly newChatButton: Locator;
  readonly historyButton: Locator;
  readonly bookmarksButton: Locator;

  // Prompt Suggestions
  readonly promptPills: Locator;

  // History & Bookmarks Side Drawer
  readonly historyHeading: Locator;
  readonly historyDrawer: Locator;
  readonly historySearchInput: Locator;
  readonly historyChatItems: Locator;

  // Message Bubbles
  readonly userMessageBubbles: Locator;
  readonly assistantMessageBubbles: Locator;

  // Overlay & Loader
  readonly overlayOkBtn: Locator;
  readonly loadingSpinner: Locator;

  constructor(page: Page) {
    super(page);

    // Header & Titles (Scoped to visible AI Assistant page elements)
    this.pageHeaderTitle = page.getByRole('heading', { name: 'AI Assistant', exact: false }).first();
    this.assistantSubheading = page.getByRole('heading', { name: 'PowerConnect AI Assistant', exact: false }).first();

    // Chat input bar strictly scoped to AI Assistant container
    this.chatInputWrapper = page.locator('#chat-input-glow-wrapper').first();
    this.chatInput = page.locator('#chat-input-glow-wrapper textarea, textarea[placeholder*="Type your message"]').first();
    this.sendButton = page.locator('#chat-input-glow-wrapper button:has(svg.lucide-arrow-up)').first();

    // Action buttons
    this.newChatButton = page.locator('button:has(svg.lucide-square-pen), [title="New Chat"], button:has-text("New Chat")').first();
    this.historyButton = page.locator('button.tw\\:rounded-full:has(svg.lucide-history), button:has(svg.lucide-history-icon), [title="History"]').first();
    this.bookmarksButton = page.locator('button.tw\\:rounded-full:has(svg.lucide-bookmark), [title="Bookmarks"]').first();

    // Suggested question buttons (strictly visible prompt buttons)
    this.promptPills = page.locator('button:has-text("Start Service"), button:has-text("Stop Service"), button:has-text("Payment Methods")');

    // Right-side History Drawer / Panel
    this.historyHeading = page.locator('h4:has-text("Recent History")').first();
    this.historyDrawer = page.locator('div.tw\\:w-\\[320px\\], div:has(> h4:has-text("Recent History"))').first();
    this.historySearchInput = page.locator('input[placeholder*="Search history"], input[placeholder*="Search"]').first();
    this.historyChatItems = page.locator('div.tw\\:w-\\[320px\\] div[cursor*="pointer"], div.tw\\:w-\\[320px\\] span.tw\\:truncate');

    // Chat Messages
    this.userMessageBubbles = page.locator('li.send, li.send-chat, .send-chat');
    this.assistantMessageBubbles = page.locator('li.receive, li.receive-chat, .receive-chat');

    // Network / Alert Overlay & Loading Indicator
    this.overlayOkBtn = page.locator('div[data-testid="modal-container"] button:has-text("OK"), button:has-text("OK"), button:has-text("Got it")').first();
    this.loadingSpinner = page.locator('img[alt="Loading..."], .loading-spinner, img[src*="loading"]').first();
  }

  /**
   * Dismiss transient modal overlays if they appear.
   */
  async dismissOverlays(): Promise<void> {
    try {
      if (await this.overlayOkBtn.isVisible({ timeout: 1500 })) {
        await this.overlayOkBtn.click({ timeout: 2000 });
      }
    } catch {
      // Ignore if no modal is visible
    }
  }

  /**
   * Navigate directly to the AI Assistant module and wait for the chat container to mount.
   */
  async gotoAiAssistant(): Promise<void> {
    await this.dismissOverlays();
    await this.page.goto('/ai-assistant', { waitUntil: 'commit' });
    await this.page.waitForURL(/.*ai-assistant.*/, { timeout: 30000 });

    // Wait for the loading spinner to detach / disappear
    try {
      await this.loadingSpinner.waitFor({ state: 'detached', timeout: 25000 });
    } catch {
      // Continue if loader already disappeared
    }

    // Ensure the chat input wrapper is mounted and ready
    await this.chatInputWrapper.waitFor({ state: 'visible', timeout: 30000 });
    await this.dismissOverlays();
  }

  /**
   * Type a query into the chat input and submit via Enter key.
   */
  async sendQuery(queryText: string): Promise<void> {
    await this.dismissOverlays();
    await this.chatInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.chatInput.fill(queryText);
    await this.chatInput.press('Enter');
  }

  /**
   * Click a prompt suggestion pill by label or index.
   */
  async clickPromptSuggestion(index: number = 0): Promise<string> {
    await this.dismissOverlays();
    const pill = this.promptPills.nth(index);
    await pill.waitFor({ state: 'visible', timeout: 10000 });
    const pillText = (await pill.textContent())?.trim() || '';
    await pill.click();
    return pillText;
  }

  /**
   * Click the 'New Chat' button to start a fresh conversation session.
   */
  async startNewChat(): Promise<void> {
    await this.dismissOverlays();
    if (await this.newChatButton.isVisible({ timeout: 3000 })) {
      await this.newChatButton.click();
    }
  }

  /**
   * Toggle the History drawer.
   */
  async toggleHistory(): Promise<void> {
    await this.dismissOverlays();
    if (await this.historyButton.isVisible({ timeout: 3000 })) {
      await this.historyButton.click();
    }
  }

  /**
   * Toggle the Bookmarks drawer.
   */
  async toggleBookmarks(): Promise<void> {
    await this.dismissOverlays();
    if (await this.bookmarksButton.isVisible({ timeout: 3000 })) {
      await this.bookmarksButton.click();
    }
  }

  /**
   * Filter past chat sessions by searching in the History drawer.
   */
  async searchHistory(term: string): Promise<void> {
    await this.dismissOverlays();
    await this.historySearchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.historySearchInput.fill('');
    await this.historySearchInput.fill(term);
  }
}
