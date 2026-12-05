import { test, expect } from "./support/fixtures";

test("heal returns the primary selector when it matches", async ({ page, heal }) => {
  await page.goto("/");
  const contact = await heal("section#contact", []);
  expect(await contact.getAttribute("id")).toBe("contact");
});

test("heal falls back when the primary selector is missing", async ({ page, heal }) => {
  await page.goto("/");
  const heading = await heal("#does-not-exist", [
    { name: "role", selector: 'role=heading[name="Get a free quote"]', confidence: 0.95 },
  ]);
  await expect(heading).toHaveText("Get a free quote");
});

test("requests to other hosts are blocked", async ({ page, blockedRequests }) => {
  await page.goto("/");
  await page.evaluate(() => fetch("https://example.com/").catch(() => null));
  expect(blockedRequests).toContain("https://example.com/");
});
