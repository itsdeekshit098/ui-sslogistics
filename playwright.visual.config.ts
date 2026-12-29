import { defineConfig, devices } from "@playwright/test";

/**
 * Screenshot capture for layout work — not part of `npm run test:e2e`.
 * Same mocked dev server as playwright.config.ts. See e2e-visual/README.md.
 */
// VISUAL_BASE_URL points the run at another already-running mocked server
// (e.g. a worktree of an older commit, to rebuild a desktop reference).
const baseURL = process.env.VISUAL_BASE_URL ?? "http://localhost:3100";

export default defineConfig({
  testDir: "./e2e-visual",
  fullyParallel: true,
  reporter: [["list"]],
  outputDir: "visual-snapshots/.results",
  // One baseline folder per project, so light/dark and phone/desktop never share a file.
  snapshotPathTemplate: "visual-snapshots/baseline/{projectName}/{arg}{ext}",
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 0,
      animations: "disabled",
      stylePath: "./e2e-visual/hide-dev-overlay.css",
    },
  },

  use: { baseURL },

  projects: [
    {
      name: "mobile-light",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, colorScheme: "light" },
    },
    {
      name: "mobile-dark",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, colorScheme: "dark" },
    },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "light" },
    },
    {
      name: "desktop-dark",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "dark" },
    },
  ],

  webServer: {
    // No Sentry: a test run would spend the real project's allowance, then fail on its 429s.
    command:
      "E2E_MOCK_AUTH=true SENTRY_DSN= NEXT_PUBLIC_SENTRY_DSN= NEXT_DIST_DIR=.next-mock-e2e NEXT_TELEMETRY_DISABLED=1 npm run dev -- --port 3100",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
