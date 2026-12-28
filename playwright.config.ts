import { defineConfig, devices } from '@playwright/test';

/** Set BASE to test a built copy instead, for example BASE=http://localhost:4110 with start.cmd running. */
const base = process.env.BASE ?? 'http://127.0.0.1:5210';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  fullyParallel: true,
  workers: 4,
  reporter: 'line',
  use: { baseURL: base, locale: 'th-TH', actionTimeout: 6_000 },
  ...(!process.env.BASE && { webServer: { command: 'npx vite --port 5210 --strictPort --host 127.0.0.1', url: base, reuseExistingServer: true } }),
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 720 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 } },
    // WebKit is the engine of Safari and of every browser on an iPhone. Only when asked for: SAFARI=1
    ...(process.env.SAFARI ? [
      { name: 'iphone', use: { ...devices['iPhone 14'], deviceScaleFactor: 1 } },
      { name: 'safari', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 720 } } },
    ] : []),
  ],
});
