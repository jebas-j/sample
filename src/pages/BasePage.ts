import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage provides reusable interaction primitives and assertions across all POMs.
 */
export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a relative or absolute URL.
   */
  async goto(path: string = ''): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait for network idle or load state.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Get current URL.
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Get page title.
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Wait for element visibility.
   */
  async waitForVisible(locator: Locator, timeout: number = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Check if element is visible without throwing immediate timeout.
   */
  async isVisible(locator: Locator): Promise<boolean> {
    return await locator.isVisible();
  }

  /**
   * Clear input and fill value safely.
   */
  async safeFill(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.fill('');
    await locator.fill(value);
  }

  /**
   * Press key in an element.
   */
  async pressKey(locator: Locator, key: string): Promise<void> {
    await locator.press(key);
  }

  /**
   * Pause execution for debugging (in milliseconds).
   */
  async pause(ms: number = 1000): Promise<void> {
    await this.page.waitForTimeout(ms);
  }
}
