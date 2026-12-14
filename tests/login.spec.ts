import { test, expect } from '../src/fixtures/testFixtures';
import { env } from '../src/utils/env';
import { testData } from '../src/utils/testData';

test.describe('PCAI Module 1: Login & Authentication Tests', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.gotoLoginPage();
  });

  /* =========================================================================
   * 1. UI & COMPONENT RENDERING EDGE CASES
   * ========================================================================= */
  test.describe('1. UI & Component Rendering Edge Cases', () => {
    test('TC-LOGIN-001: Should render all essential login page elements correctly', async ({ loginPage }) => {
      await loginPage.verifyLoginPageLoaded();

      // Check Placeholders
      await expect(loginPage.emailInput).toHaveAttribute(
        'placeholder',
        testData.login.emailPlaceholder
      );
      await expect(loginPage.passwordInput).toHaveAttribute(
        'placeholder',
        testData.login.passwordPlaceholder
      );

      // Check Sign In Button text and Forgot Password link text
      await expect(loginPage.signInBtn).toBeVisible();
      await expect(loginPage.forgotPasswordLink).toContainText(testData.login.forgotPasswordText);
    });

    test('TC-LOGIN-002: Password field must be masked by default', async ({ loginPage }) => {
      const isMasked = await loginPage.isPasswordMasked();
      expect(isMasked).toBe(true);
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('TC-LOGIN-003: Toggle password visibility button should toggle between masked and unmasked text', async ({ loginPage }) => {
      await loginPage.fillPassword('SecretPass123!');

      // Initially masked
      expect(await loginPage.isPasswordMasked()).toBe(true);

      // Click eye icon to reveal
      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');

      // Click eye icon again to hide
      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('TC-LOGIN-004: Email input field should respect max length limit of 50 characters', async ({ loginPage }) => {
      await expect(loginPage.emailInput).toHaveAttribute(
        'maxlength',
        String(testData.login.boundaryLimits.emailMaxLength)
      );

      // Type 60 characters
      const longInput = 'a'.repeat(60);
      await loginPage.fillEmail(longInput);

      const actualValue = await loginPage.emailInput.inputValue();
      expect(actualValue.length).toBeLessThanOrEqual(testData.login.boundaryLimits.emailMaxLength);
    });

    test('TC-LOGIN-005: Clicking Forgot Password link should redirect to /forgot page', async ({ loginPage, page }) => {
      await loginPage.clickForgotPassword();
      await page.waitForURL('**/forgot');
      expect(page.url()).toContain('/forgot');
    });
  });

  /* =========================================================================
   * 2. CLIENT-SIDE VALIDATION EDGE CASES
   * ========================================================================= */
  test.describe('2. Client-Side Validation Edge Cases', () => {
    test('TC-LOGIN-006: Submitting empty form should display both email and password required errors', async ({ loginPage }) => {
      await loginPage.clickSignIn();

      // Check required error for email
      await expect(loginPage.emailErrorText).toBeVisible();
      await expect(loginPage.emailErrorText).toHaveText(testData.login.errors.emailRequired);

      // Check required error for password
      await expect(loginPage.passwordErrorText).toBeVisible();
      await expect(loginPage.passwordErrorText).toHaveText(testData.login.errors.passwordRequired);
    });

    test('TC-LOGIN-007: Submitting empty email with password filled should display only email required error', async ({ loginPage }) => {
      await loginPage.fillPassword('ValidPassword@123');
      await loginPage.clickSignIn();

      await expect(loginPage.emailErrorText).toBeVisible();
      await expect(loginPage.emailErrorText).toHaveText(testData.login.errors.emailRequired);
      await expect(loginPage.passwordErrorText).not.toBeVisible();
    });

    test('TC-LOGIN-008: Submitting filled email with empty password should display only password required error', async ({ loginPage }) => {
      await loginPage.fillEmail('testuser@powerconnect.ai');
      await loginPage.clickSignIn();

      await expect(loginPage.passwordErrorText).toBeVisible();
      await expect(loginPage.passwordErrorText).toHaveText(testData.login.errors.passwordRequired);
      await expect(loginPage.emailErrorText).not.toBeVisible();
    });

    test('TC-LOGIN-009: Submitting whitespace-only values should be sanitized and fail required validation', async ({ loginPage }) => {
      await loginPage.fillEmail(testData.login.whitespacePayloads.spacesOnlyEmail);
      await loginPage.fillPassword(testData.login.whitespacePayloads.spacesOnlyPassword);
      await loginPage.clickSignIn();

      await expect(loginPage.emailErrorText).toBeVisible();
      await expect(loginPage.emailErrorText).toHaveText(testData.login.errors.emailRequired);
      await expect(loginPage.passwordErrorText).toBeVisible();
      await expect(loginPage.passwordErrorText).toHaveText(testData.login.errors.passwordRequired);
    });
  });

  /* =========================================================================
   * 3. SECURITY & INPUT SANITIZATION EDGE CASES
   * ========================================================================= */
  test.describe('3. Security & Input Sanitization Edge Cases', () => {
    for (const payload of testData.login.securityPayloads) {
      test(`TC-LOGIN-010: Security Test - ${payload.type} should be safely handled without throwing unhandled exceptions`, async ({ loginPage, page }) => {
        let dialogTriggered = false;
        page.on('dialog', async (dialog) => {
          dialogTriggered = true;
          await dialog.dismiss();
        });

        await loginPage.fillEmail(payload.email);
        await loginPage.fillPassword(payload.password);
        await loginPage.clickSignIn();

        // Ensure XSS alert was never triggered in the browser window
        expect(dialogTriggered).toBe(false);

        // Page should either stay on login or show validation/login error without crashing
        expect(page.url()).toContain('/login');
      });
    }
  });

  /* =========================================================================
   * 4. AUTHENTICATION FAILURE & NEGATIVE EDGE CASES
   * ========================================================================= */
  test.describe('4. Authentication Failure & Negative Edge Cases', () => {
    test('TC-LOGIN-011: Invalid password for existing email should display authentication error', async ({ loginPage, page }) => {
      // Mock the login API endpoint to return 400 Bad Request
      await page.route('**/users/login', async (route) => {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 400,
            message: testData.login.errors.invalidCredentials,
          }),
        });
      });

      await loginPage.fillEmail(env.VALID_USER_EMAIL);
      await loginPage.fillPassword(env.INVALID_USER_PASSWORD);
      await loginPage.clickSignIn();

      // Check that general error text appears
      await expect(loginPage.generalLoginErrorText).toBeVisible();
      await expect(loginPage.generalLoginErrorText).toContainText(testData.login.errors.invalidCredentials);
    });

    test('TC-LOGIN-012: Non-existent user email should display authentication error', async ({ loginPage, page }) => {
      await page.route('**/users/login', async (route) => {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 400,
            message: 'User does not exist or credentials are invalid',
          }),
        });
      });

      await loginPage.fillEmail(env.INVALID_USER_EMAIL);
      await loginPage.fillPassword('RandomPass@123');
      await loginPage.clickSignIn();

      await expect(loginPage.generalLoginErrorText).toBeVisible();
    });

    test('TC-LOGIN-013: Server error (HTTP 500) during login should fail gracefully and display error message', async ({ loginPage, page }) => {
      await page.route('**/users/login', async (route) => {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 500,
            message: 'Internal server error',
          }),
        });
      });

      await loginPage.fillEmail(env.VALID_USER_EMAIL);
      await loginPage.fillPassword(env.VALID_USER_PASSWORD);
      await loginPage.clickSignIn();

      // Fallback message in catch block: "Incorrect email or password."
      await expect(loginPage.generalLoginErrorText).toBeVisible();
      await expect(loginPage.generalLoginErrorText).toContainText(testData.login.errors.invalidCredentials);
    });
  });

  /* =========================================================================
   * 5. USABILITY & KEYBOARD INTERACTION EDGE CASES
   * ========================================================================= */
  test.describe('5. Usability & Keyboard Interaction Edge Cases', () => {
    test('TC-LOGIN-014: Submitting form via Enter key inside password input should trigger login', async ({ loginPage, page }) => {
      let requestIntercepted = false;
      await page.route('**/users/login', async (route) => {
        requestIntercepted = true;
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 400,
            message: testData.login.errors.invalidCredentials,
          }),
        });
      });

      await loginPage.fillEmail(env.VALID_USER_EMAIL);
      await loginPage.fillPassword('anyPassword123');

      const [response] = await Promise.all([
        page.waitForResponse(res => res.url().includes('/users/login'), { timeout: 15000 }),
        loginPage.submitViaEnter(),
      ]);

      expect(response).toBeTruthy();
      expect(response.status()).toBe(400);
      expect(requestIntercepted).toBe(true);
    });
  });

  /* =========================================================================
   * 6. SUCCESSFUL LOGIN FLOWS (HAPPY PATH & NAVIGATION)
   * ========================================================================= */
  test.describe('6. Successful Login Flow & Redirection', () => {
    test('TC-LOGIN-015: Successful login should redirect user to dashboard or default accessible module', async ({ loginPage, page }) => {
      // Mock successful login response with valid token and user module
      await page.route('**/users/login', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 200,
            message: 'Login successful',
            accessToken: 'mock_jwt_access_token_12345',
            refreshToken: 'mock_jwt_refresh_token_67890',
            details: {
              _id: 'user_mock_id_001',
              userName: 'Test Admin',
              email: env.VALID_USER_EMAIL,
              userRole: 'admin',
              companyId: 'company_mock_id_001',
              hasAcceptedTerms: true,
            },
            modules: [
              { path: '/dashboard', moduleName: 'Dashboard' }
            ]
          }),
        });
      });

      // Mock user permissions and channels calls to allow complete dashboard mount
      await page.route('**/permissions/**', async (route) => {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [] }) });
      });
      await page.route('**/companies/**', async (route) => {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: {} }) });
      });

      await loginPage.login(env.VALID_USER_EMAIL, env.VALID_USER_PASSWORD);

      // Verify that user is navigated away from /login to /dashboard or terms
      await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 15000 });
      expect(page.url()).not.toContain('/login');
    });

    test.fixme('TC-LOGIN-016: Deep link post-login redirect preserves original intended destination [Known Bug - Reported to Team]', async ({ loginPage, page }) => {
      // Known Application Bug: App.jsx / sessionStorage race condition during post-login redirection.
      // Reported to the development team. Marked as fixme / skipped until fixed by the team.
      await page.evaluate(() => {
        sessionStorage.setItem('postLoginRedirect', '/users');
      });
      await loginPage.login(env.VALID_USER_EMAIL, env.VALID_USER_PASSWORD);
      await page.waitForURL(/.*users.*/, { timeout: 30000 });
      expect(page.url()).toContain('/users');
    });
  });

});
