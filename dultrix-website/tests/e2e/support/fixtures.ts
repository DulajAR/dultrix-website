import { test as base, expect, type Locator } from "@playwright/test";
import { createSelfHealingRuntime, type LocatorStrategy } from "autoheal-qa";

type Fixtures = {
  heal: (primary: string, fallbacks: LocatorStrategy[]) => Promise<Locator>;
  blockedRequests: string[];
  openedUrls: string[];
  blockExternalRequests: void;
  captureOpenedUrls: void;
};

export const test = base.extend<Fixtures>({
  blockedRequests: async ({}, use) => {
    await use([]);
  },

  // URLs the page tried to open: every window.open() call and every mailto:
  // navigation. Nothing is actually opened.
  openedUrls: async ({}, use) => {
    await use([]);
  },

  // Automatic. window.open is replaced before any page script runs, so no
  // popup or WhatsApp page is ever opened. A mailto: navigation shows up as a
  // request event in Chromium (it then fails, so no mail app is launched).
  captureOpenedUrls: [
    async ({ page, context, openedUrls }, use) => {
      await page.exposeFunction("__recordOpenedUrl", (url: string) => {
        openedUrls.push(url);
      });
      await page.addInitScript(() => {
        window.open = (url?: string | URL) => {
          (window as unknown as { __recordOpenedUrl: (u: string) => void }).__recordOpenedUrl(String(url));
          return null;
        };
      });
      context.on("request", (request) => {
        if (request.url().startsWith("mailto:")) openedUrls.push(request.url());
      });
      await use();
    },
    { auto: true },
  ],

  // Automatic: every test gets this without asking for it.
  blockExternalRequests: [
    async ({ context, baseURL, blockedRequests }, use) => {
      // Compare origin (scheme + host + port), not just hostname, so a server on
      // another port of the same machine counts as a different host.
      const allowedOrigin = new URL(baseURL ?? "http://127.0.0.1:3100").origin;
      await context.route("**/*", async (route) => {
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
