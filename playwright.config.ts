import { defineConfig } from '@playwright/test';
export default defineConfig({ workers: 1, testDir: './candidate-tests', testMatch: '**/*.browser.ts', use: { baseURL: 'http://127.0.0.1:4825' }, webServer: { command: 'npm run preview -- --ignore-lock', url: 'http://127.0.0.1:4825', reuseExistingServer: false } });
