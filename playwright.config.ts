import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4193";
export default defineConfig({
  testDir: "./tests/browser",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PAWKET_CHROMIUM },
  },
  webServer: {
    command: "node scripts/serve-web.mjs",
    env: { PORT: "4193" },
    url: baseURL,
  },
});
