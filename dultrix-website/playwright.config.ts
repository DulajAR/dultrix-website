import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "tests/e2e",
  retries: 0,
  fullyParallel: true,
  reporter: [
    ["list"],
    ["html", { outputFolder: "reports/html", open: "never" }],
    ["autoheal-qa/reporter"],
  ],
  use: {
    baseURL,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: "npm run build && npx http-server out -p 3100 -a 127.0.0.1 -s",
          url: "http://127.0.0.1:3100",
          reuseExistingServer: false,
          timeout: 180_000,
        },
      }),
});
