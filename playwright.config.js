import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    headless: false,
    actionTimeout: 15_000,
    navigationTimeout: 60_000,
    baseURL: process.env.BASE_URL || undefined,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
});
