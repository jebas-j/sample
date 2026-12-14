import { test as baseTest, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { UserManagementPage } from '../pages/UserManagementPage';
import { AiAssistantPage } from '../pages/AiAssistantPage';

type TestFixtures = {
  loginPage: LoginPage;
  userManagementPage: UserManagementPage;
  aiAssistantPage: AiAssistantPage;
};

export const test = baseTest.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  userManagementPage: async ({ page }, use) => {
    const userManagementPage = new UserManagementPage(page);
    await use(userManagementPage);
  },
  aiAssistantPage: async ({ page }, use) => {
    const aiAssistantPage = new AiAssistantPage(page);
    await use(aiAssistantPage);
  },
});

export { expect };
