import { test as base, expect, type Locator } from "@playwright/test";
import { createSelfHealingRuntime, type LocatorStrategy } from "autoheal-qa";

type Fixtures = {
  heal: (primary: string, fallbacks: LocatorStrategy[]) => Promise<Locator>;
  blockedRequests: string[];
  blockExternalRequests: void;
};

export const test = base.extend<Fixtures>({
  blockedRequests: async ({}, use) => {
    await use([]);
  },

  // Automatic: every test gets this without asking for it.
  blockExternalRequests: [
    async ({ page, baseURL, blockedRequests }, use) => {
      // Compare origin (scheme + host + port), not just hostname, so a server on
      // another port of the same machine counts as a different host.
      const allowedOrigin = new URL(baseURL ?? "http://127.0.0.1:3100").origin;
      await page.route("**/*", async (route) => {
        const url = route.request().url();
        if (new URL(url).origin === allowedOrigin) {
          await route.continue();
          return;
        }
        blockedRequests.push(url);
        await route.abort();
      });
      await use();
    },
    { auto: true },
  ],

  heal: async ({ page }, use) => {
    const { locator } = createSelfHealingRuntime(page);
    await use((primary, fallbacks) =>
      locator.resolve(primary, fallbacks, { enabled: true, timeoutMs: 2000 }),
    );
  },
});

export { expect };
