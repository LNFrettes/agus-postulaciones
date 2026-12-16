import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.BASE_URL || undefined,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
});
