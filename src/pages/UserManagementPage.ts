import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class UserManagementPage extends BasePage {
  readonly addUserButton: Locator;
  readonly modal: Locator;
  readonly modalTitle: Locator;
  readonly roleSelect: Locator;
  readonly companySelect: Locator;
  readonly userNameInput: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly mobileNumberInput: Locator;
  readonly togglePasswordButton: Locator;
  readonly toggleConfirmPasswordButton: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  readonly searchInput: Locator;
  readonly userTable: Locator;

  // Field error locators
  readonly userNameError: Locator;
  readonly firstNameError: Locator;
  readonly lastNameError: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly confirmPasswordError: Locator;

  constructor(page: Page) {
    super(page);

    this.addUserButton = page.getByRole('button', { name: /Add User/i });
    this.modal = page.locator('#user-management-form').locator('..');
    this.modalTitle = page.getByRole('heading', { name: 'Add User' });

    // Select dropdown controls
    this.roleSelect = page.locator('#user-management-form .react-select__control').first();
    this.companySelect = page.locator('#user-management-form .react-select__control').nth(1);

    // Input fields
    this.userNameInput = page.locator('input#userName, input[name="userName"]').first();
    this.firstNameInput = page.locator('input#firstName, input[name="firstName"]').first();
    this.lastNameInput = page.locator('input#lastName, input[name="lastName"]').first();
    this.emailInput = page.locator('form#user-management-form input#email, form#user-management-form input[name="email"]').first();
    this.passwordInput = page.locator('form#user-management-form input#password, form#user-management-form input[name="password"]').first();
    this.confirmPasswordInput = page.locator('form#user-management-form input#confirmPassword, form#user-management-form input[name="confirmPassword"]').first();
    this.mobileNumberInput = page.locator('input#mobileNumber, input[name="mobileNumber"]').first();

    // Eye buttons
    this.togglePasswordButton = page.locator('button[aria-label*="password" i]').first();
    this.toggleConfirmPasswordButton = page.locator('button[aria-label*="password" i]').last();

    // Modal Action buttons
    this.submitButton = page.locator('button[type="submit"][form="user-management-form"]');
    this.cancelButton = page.getByRole('button', { name: /Cancel/i });

    // Search & Table
    this.searchInput = page.locator('.userlist-searchbox input, input[placeholder="Search"]').first();
    this.userTable = page.locator('.user-table-contents, table, [role="table"]');

    // Validation errors
    this.userNameError = page.locator('span.tw\\:text-\\(--color-red\\)').filter({ hasText: /user\s*name/i });
    this.firstNameError = page.locator('span.tw\\:text-\\(--color-red\\)').filter({ hasText: /first\s*name/i });
    this.lastNameError = page.locator('span.tw\\:text-\\(--color-red\\)').filter({ hasText: /last\s*name/i });
    this.emailError = page.locator('span.tw\\:text-\\(--color-red\\)').filter({ hasText: /email/i });
    this.passwordError = page.locator('span.tw\\:text-\\(--color-red\\)').filter({ hasText: /password/i }).first();
    this.confirmPasswordError = page.locator('span.tw\\:text-\\(--color-red\\)').filter({ hasText: /confirm|match/i });
  }

  async dismissOverlays(): Promise<void> {
    const okBtn = this.page.getByRole('button', { name: 'OK' });
    if (await okBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await okBtn.click();
      await this.page.waitForTimeout(500);
    }
  }

  async gotoUserManagement(): Promise<void> {
    if (!this.page.url().includes('/users')) {
      await this.goto('/users');
    }
    await this.waitForLoad();
    await this.dismissOverlays();
    await expect(this.addUserButton).toBeVisible({ timeout: 20000 });
  }

  async openAddUserModal(): Promise<void> {
    await this.dismissOverlays();
    await expect(this.addUserButton).toBeVisible({ timeout: 15000 });
    await this.addUserButton.click();
    await expect(this.userNameInput).toBeVisible({ timeout: 10000 });
  }

  async closeAddUserModal(): Promise<void> {
    await this.cancelButton.click();
    await expect(this.userNameInput).not.toBeVisible({ timeout: 10000 });
  }

  async selectRole(roleName?: string): Promise<void> {
    await this.roleSelect.click();
    await this.page.waitForTimeout(400);
    if (roleName) {
      await this.page.locator('.react-select__option, [id*="-option-"]').filter({ hasText: roleName }).click();
    } else {
      const firstOption = this.page.locator('.react-select__option, [id*="-option-"]').first();
      await expect(firstOption).toBeVisible({ timeout: 5000 });
      await firstOption.click();
    }
  }

  async selectCompany(companyName?: string): Promise<void> {
    const isCompanyVisible = await this.companySelect.isVisible({ timeout: 3000 }).catch(() => false);
    if (isCompanyVisible) {
      await this.companySelect.click();
      await this.page.waitForTimeout(400);
      if (companyName) {
        await this.page.locator('.react-select__option, [id*="-option-"]').filter({ hasText: companyName }).click();
      } else {
        const firstOption = this.page.locator('.react-select__option, [id*="-option-"]').first();
        await expect(firstOption).toBeVisible({ timeout: 5000 });
        await firstOption.click();
      }
    }
  }

  async fillUserForm(details: {
    role?: string;
    company?: string;
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    confirmPassword?: string;
    mobileNumber?: string;
  }): Promise<void> {
    if (details.role) {
      await this.selectRole(details.role);
    } else {
      await this.selectRole();
    }

    await this.selectCompany(details.company);

    await this.userNameInput.fill(details.userName);
    await this.firstNameInput.fill(details.firstName);
    await this.lastNameInput.fill(details.lastName);
    await this.emailInput.fill(details.email);

    if (details.password !== undefined) {
      await this.passwordInput.fill(details.password);
    }
    if (details.confirmPassword !== undefined) {
      await this.confirmPasswordInput.fill(details.confirmPassword);
    }
    if (details.mobileNumber) {
      await this.mobileNumberInput.fill(details.mobileNumber);
    }
  }

  async submitForm(): Promise<void> {
    await this.submitButton.click();
  }

  async searchUser(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.page.waitForTimeout(1000);
  }
}