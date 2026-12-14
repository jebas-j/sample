import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests', // ONLY look in the tests folder of this project
  testMatch: '**/*.spec.ts',
  testIgnore: [
    '**/pcai-backend-development/**',
    '**/pcai-frontend-development/**',
    '**/node_modules/**',
  ],
  timeout: 60000,
  fullyParallel: false,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    [path.resolve(__dirname, 'src/reporters/ExecutionReporter.ts')],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://dev.powerconnect.ai',
    headless: false, // Run headed
    actionTimeout: 15000,
    navigationTimeout: 60000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
    projects: [
      {
        name: 'chromium',
        use: {
          ...devices['Desktop Chrome'],
          channel: 'chrome', // <-- Uses your installed Google Chrome directly!
        },
      },
    ],

});
