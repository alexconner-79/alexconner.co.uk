import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://localhost:3100',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: { command: 'npm run build && npm start -- -p 3100', url: 'http://localhost:3100', timeout: 120_000, reuseExistingServer: true },
});
