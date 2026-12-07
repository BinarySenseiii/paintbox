import { defineConfig } from "@playwright/test";
const baseURL = process.env.PAINTBOX_TEST_URL ?? "http://127.0.0.1:3191";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  reporter: "list",
  retries: 0,
  timeout: 30000,
  use: {
    baseURL,
    channel: process.env.PAINTBOX_BROWSER_CHANNEL || undefined,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: process.env.PAINTBOX_TEST_URL
    ? undefined
    : {
        command: "npm run start -- -H 127.0.0.1 -p 3191",
        url: baseURL,
        reuseExistingServer: false,
      },
});
