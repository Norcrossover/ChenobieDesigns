import {defineConfig, devices} from '@playwright/test'

// Serves the repo root exactly like GitHub Pages does, then drives it in a real browser.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : [['list'], ['html', {open: 'never'}]],
  use: {
    baseURL: 'http://localhost:8000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'python -m http.server 8000',
    url: 'http://localhost:8000',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {name: 'desktop', use: {...devices['Desktop Chrome']}},
    // The gallery carousel switches to 80%-width cards under 560px; 375px is the
    // viewport CLAUDE.md says to check. Chromium-based on purpose -- this covers layout,
    // not engine parity, so it avoids pulling a second browser download. Add a webkit
    // project if a Safari-specific bug ever shows up.
    {name: 'mobile', use: {...devices['Pixel 5'], viewport: {width: 375, height: 812}}},
  ],
})
