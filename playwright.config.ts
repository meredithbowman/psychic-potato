import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3000";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  projects: [
    { name: "Chromium", use: { browserName: "chromium" } },
    { name: "WebKit", use: { browserName: "webkit" } },
  ],
  webServer: { command: "pnpm dev", url: baseURL, reuseExistingServer: true },
  workers: 2,
  timeout: 45000,
});
