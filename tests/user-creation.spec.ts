import { test, expect } from '../src/fixtures/testFixtures';
import { env } from '../src/utils/env';

test.describe('PCAI Module 2: User Creation & User Management Tests', () => {
  test.setTimeout(90000);

  test.beforeEach(async ({ page, loginPage, userManagementPage }) => {
    // Navigate to Login page
    await loginPage.gotoLoginPage();

    // Login as valid admin user
    await loginPage.login(env.VALID_USER_EMAIL, env.VALID_USER_PASSWORD);
    await page.waitForURL(/.*dashboard.*/, { timeout: 30000 });

    // Navigate to User Management
    await userManagementPage.gotoUserManagement();
  });

  test('TC-USER-001: Should render User Management page and toggle Add User modal', async ({ userManagementPage }) => {
    await expect(userManagementPage.addUserButton).toBeVisible();

    // Open modal
    await userManagementPage.openAddUserModal();
    await expect(userManagementPage.modalTitle).toBeVisible();
    await expect(userManagementPage.userNameInput).toBeVisible();

    // Close modal via Cancel button
    await userManagementPage.closeAddUserModal();
    await expect(userManagementPage.userNameInput).not.toBeVisible();
  });

  test('TC-USER-002: Should display validation errors when submitting empty Add User form', async ({ userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    // Submit without filling any field
    await userManagementPage.submitForm();

    // Assert validation errors
    await expect(userManagementPage.userNameError).toBeVisible({ timeout: 5000 });
    await expect(userManagementPage.firstNameError).toBeVisible({ timeout: 5000 });
    await expect(userManagementPage.lastNameError).toBeVisible({ timeout: 5000 });
    await expect(userManagementPage.emailError).toBeVisible({ timeout: 5000 });
    await expect(userManagementPage.passwordError).toBeVisible({ timeout: 5000 });
  });

  test('TC-USER-003: Should display validation error when First Name or Last Name is missing', async ({ userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    // Fill username and email but omit First Name
    await userManagementPage.userNameInput.fill('testuser');
    await userManagementPage.lastNameInput.fill('Doe');
    await userManagementPage.emailInput.fill('testuser@example.com');
    await userManagementPage.submitForm();

    await expect(userManagementPage.firstNameError).toBeVisible({ timeout: 5000 });
    await expect(userManagementPage.firstNameError).toHaveText(/first\s*name/i);
  });

  test('TC-USER-004: Should validate invalid email formats', async ({ userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    // Type invalid email format
    await userManagementPage.emailInput.fill('invalid-email-format');
    await userManagementPage.submitForm();

    await expect(userManagementPage.emailError).toBeVisible({ timeout: 5000 });
  });

  test('TC-USER-005: Should reject duplicate email address of existing user', async ({ page, userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    const existingEmail = env.VALID_USER_EMAIL;

    // Wait for checkEmail network call that debounces after typing (NestJS Post returns 201)
    const checkEmailPromise = page.waitForResponse(
      response => response.url().toLowerCase().includes('checkemail') && response.status() < 400,
      { timeout: 15000 }
    ).catch(() => null);

    await userManagementPage.emailInput.fill(existingEmail);
    await userManagementPage.emailInput.blur();
    await checkEmailPromise;

    // Submit form after duplicate check completes
    await userManagementPage.submitForm();

    // Assert duplicate email error message
    await expect(userManagementPage.emailError).toBeVisible({ timeout: 10000 });
    await expect(userManagementPage.emailError).toHaveText(/already exists|exists/i);
  });

  test('TC-USER-006: Should display validation error when password does not meet complexity', async ({ userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    // Enter weak password (too short, no special character)
    await userManagementPage.passwordInput.fill('weak');
    await userManagementPage.submitForm();

    await expect(userManagementPage.passwordError).toBeVisible({ timeout: 5000 });
  });

  test('TC-USER-007: Should display error when Confirm Password does not match Password', async ({ userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    await userManagementPage.passwordInput.fill('Pcai@Admin2026!');
    await userManagementPage.confirmPasswordInput.fill('DifferentPassword999!');
    await userManagementPage.submitForm();

    await expect(userManagementPage.confirmPasswordError).toBeVisible({ timeout: 5000 });
  });

  test('TC-USER-008: Toggle password and confirm password visibility in modal', async ({ userManagementPage }) => {
    await userManagementPage.openAddUserModal();

    await userManagementPage.passwordInput.fill('SecretPassword@123');
    await userManagementPage.confirmPasswordInput.fill('SecretPassword@123');

    // Initially both are masked
    expect(await userManagementPage.passwordInput.getAttribute('type')).toBe('password');
    expect(await userManagementPage.confirmPasswordInput.getAttribute('type')).toBe('password');

    // Toggle password visibility
    await userManagementPage.togglePasswordButton.click();
    expect(await userManagementPage.passwordInput.getAttribute('type')).toBe('text');

    // Toggle confirm password visibility
    await userManagementPage.toggleConfirmPasswordButton.click();
    expect(await userManagementPage.confirmPasswordInput.getAttribute('type')).toBe('text');
  });

  test('TC-USER-009: Successfully create a new user with valid details and verify in table', async ({ page, userManagementPage }) => {
    const uniqueId = Date.now().toString().slice(-6);
    // First name and last name must contain only letters (nameRegex: /^[A-Za-z\s]+$/)
    const alphaSuffix = Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);
    const newUserData = {
      userName: `user_${uniqueId}`,
      firstName: `First${alphaSuffix}`,
      lastName: `Last${alphaSuffix}`,
      email: `pcai_user_${uniqueId}@example.com`,
      password: 'Pcai@User1234!',
      confirmPassword: 'Pcai@User1234!',
      mobileNumber: '+1987654321',
    };

    await userManagementPage.openAddUserModal();
    await userManagementPage.fillUserForm(newUserData);

    // Submit form
    await userManagementPage.submitForm();

    // Verify modal closes after creation
    await expect(userManagementPage.userNameInput).not.toBeVisible({ timeout: 25000 });

    // Search for the newly created user in the user table
    await userManagementPage.searchUser(newUserData.email);

    // Verify the user row is displayed in the table
    const userRow = page.locator('tr, [role="row"]').filter({ hasText: newUserData.email });
    await expect(userRow.first()).toBeVisible({ timeout: 15000 });
  });
});