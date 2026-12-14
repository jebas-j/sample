import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object Model for the PowerConnect AI (PCAI) Login Screen.
 * Based on frontend implementation at pcai-frontend-development/src/containers/login/index.jsx
 */
export class LoginPage extends BasePage {
  // Locators
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordToggleBtn: Locator;
  readonly signInBtn: Locator;
  readonly forgotPasswordLink: Locator;
  readonly ssoSignInBtn: Locator;
  readonly emailErrorText: Locator;
  readonly passwordErrorText: Locator;
  readonly generalLoginErrorText: Locator;
  readonly loginContainer: Locator;
  readonly loginCard: Locator;
  readonly topLogo: Locator;
  readonly signInHeading: Locator;
  readonly poweredByLogo: Locator;

  constructor(page: Page) {
    super(page);

    // Form inputs and controls
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    // The eye button sits inside the password container
    this.passwordToggleBtn = page.locator('div.tw\\:relative button[type="button"]').first();
    this.signInBtn = page.locator('button[type="submit"]:has-text("Sign in")');
    this.forgotPasswordLink = page.locator('a[href="/forgot"], a:has-text("Forgot password?")');
    this.ssoSignInBtn = page.locator('button:has-text("Sign in with Microsoft")');

    // Error messages
    // The email error is rendered immediately below email field
    this.emailErrorText = page.locator('form > div:has(#email) + div span.tw\\:text-\\(--color-red\\), span:has-text("Email is required!")').first();
    // The password error is rendered below password field
    this.passwordErrorText = page.locator('form > div:has(#password) + div span.tw\\:text-\\(--color-red\\), span:has-text("Password is required!")').first();
    // General error container rendered above submit button
    this.generalLoginErrorText = page.locator('form div.tw\\:text-\\(--color-red\\)').last();

    // Visual elements
    this.loginContainer = page.locator('.login-container');
    this.loginCard = page.locator('div.tw\\:w-105\\!, div.tw\\:rounded-\\[20px\\]\\!').first();
    this.topLogo = page.locator('img[alt="logo"]').first();
    this.signInHeading = page.locator('h1:has-text("Sign in with your account"), h1.tw\\:text-lg').first();
    this.poweredByLogo = page.locator('img[alt="PowerConnect.AI"]');
  }

  /**
   * Navigate to the login page.
   */
  async gotoLoginPage(): Promise<void> {
    await this.goto('/login');
    await this.waitForLoad();
  }

  /**
   * Verify all initial key elements of the login page are displayed properly.
   */
  async verifyLoginPageLoaded(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInBtn).toBeVisible();
    await expect(this.forgotPasswordLink).toBeVisible();
  }

  /**
   * Fill the email input.
   */
  async fillEmail(email: string): Promise<void> {
    await this.safeFill(this.emailInput, email);
  }

  /**
   * Fill the password input.
   */
  async fillPassword(password: string): Promise<void> {
    await this.safeFill(this.passwordInput, password);
  }

  /**
   * Click the password visibility toggle (Eye/EyeOff icon).
   */
  async togglePasswordVisibility(): Promise<void> {
    await this.passwordToggleBtn.click();
  }

  /**
   * Check if password input is masked (type="password").
   */
  async isPasswordMasked(): Promise<boolean> {
    const type = await this.passwordInput.getAttribute('type');
    return type === 'password';
  }

  /**
   * Click the Sign In button.
   */
  async clickSignIn(): Promise<void> {
    await this.signInBtn.click();
  }

  /**
   * Submit the login form using the Enter key in password field.
   */
  async submitViaEnter(): Promise<void> {
    await this.passwordInput.press('Enter');
  }

  /**
   * Complete login action.
   */
  async login(email: string, password: string): Promise<void> {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickSignIn();
  }

  /**
   * Click the 'Forgot password?' link.
   */
  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }

  /**
   * Get displayed email error message text.
   */
  async getEmailError(): Promise<string> {
    return (await this.emailErrorText.textContent())?.trim() || '';
  }

  /**
   * Get displayed password error message text.
   */
  async getPasswordError(): Promise<string> {
    return (await this.passwordErrorText.textContent())?.trim() || '';
  }

  /**
   * Get general login error (e.g., 'Incorrect email or password.').
   */
  async getGeneralLoginError(): Promise<string> {
    return (await this.generalLoginErrorText.textContent())?.trim() || '';
  }

  /**
   * Clear inputs.
   */
  async clearInputs(): Promise<void> {
    await this.emailInput.fill('');
    await this.passwordInput.fill('');
  }
}

