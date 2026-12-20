import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://localhost:4173'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL, browserName: 'webkit', headless: true, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run preview -- --host localhost --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: true,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Safari'], viewport: { width: 1366, height: 800 } } },
    { name: 'phone', use: { ...devices['iPhone SE'], viewport: { width: 375, height: 667 } } },
  ],
})
