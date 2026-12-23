import { defineConfig } from '@playwright/test';
import { withGuidepup } from '@guidepup/playwright';

// A real screen reader needs the real screen: one test at a time, with a visible browser.
export default defineConfig(withGuidepup({
  testDir: '.',
  timeout: 3 * 60_000,
  retries: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:3600', browserName: 'chromium', channel: process.platform === 'win32' ? 'chrome' : undefined },
  webServer: { command: 'node ../../app/server.mjs', url: 'http://localhost:3600/health', reuseExistingServer: true },
}));
